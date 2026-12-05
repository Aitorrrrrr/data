/* Browser-safe analysis shared by the panel and its standalone GitHub delivery. */
(function (root) {
  function sides(rows, filters = {}) {
    const result = [];
    rows.forEach(b => {
      if (filters.map && b.map !== filters.map) return;
      [['a', 'b'], ['b', 'a']].forEach(([s, o]) => {
        const t = b['team_' + s];
        if (!t || t === 'RIVAL' || (filters.team && t !== filters.team)) return;
        if (filters.region && filters.regionOf(t) !== filters.region) return;
        result.push({ b, t, bans: [...new Set((b['bans_' + s] || []).filter(Boolean))],
          picks: [...new Set((b['brawlers_' + s] || []).filter(Boolean))],
          oppBans: [...new Set((b['bans_' + o] || []).filter(Boolean))] });
      });
    });
    return result;
  }
  function openPerformance(teamSides) {
    // A partially recorded ban phase cannot establish that a brawler was left open.
    const recorded = teamSides.filter(x => x.bans.length && x.oppBans.length);
    const stats = new Map();
    const get = name => {
      if (!stats.has(name)) stats.set(name, { name, banned: 0, games: 0, wins: 0 });
      return stats.get(name);
    };
    recorded.forEach(x => {
      const banned = new Set([...x.bans, ...x.oppBans]);
      banned.forEach(name => get(name).banned++);
      new Set(x.picks).forEach(name => {
        if (banned.has(name)) return;
        const r = get(name); r.games++;
        if (x.b.winner === x.t) r.wins++;
      });
    });
    return { phases: recorded.length, rows: [...stats.values()].filter(x => x.games || x.banned)
      .map(x => ({ ...x, banRate: x.banned / recorded.length, winRate: x.wins / x.games,
        adjusted: (x.wins + 5) / (x.games + 10) }))
      .sort((a, b) => b.banned - a.banned || b.games - a.games) };
  }
  function classifyOpen(data) {
    const reliable = data.rows.filter(x => x.games >= 10);
    return {
      meta: data.phases >= 10 ? data.rows.filter(x => x.banRate >= 0.7).sort((a,b) => b.banRate-a.banRate).slice(0,3) : [],
      traps: reliable.filter(x => x.banRate >= 0.2 && x.adjusted < 0.45).sort((a,b) => a.adjusted-b.adjusted).slice(0,3),
      threats: reliable.filter(x => x.banRate < 0.2 && x.adjusted >= 0.7).sort((a,b) => b.adjusted-a.adjusted || b.games-a.games).slice(0,3)
    };
  }
  function recommend(rows, map, brawler) {
    let games = 0, wins = 0, mapSides = 0;
    const popularity = new Map(), matchups = new Map();
    rows.filter(b => b.map === map).forEach(b => {
      [['a', 'b'], ['b', 'a']].forEach(([s, o]) => {
        mapSides++;
        new Set(b['brawlers_' + s] || []).forEach(e => popularity.set(e, (popularity.get(e) || 0) + 1));
        if (!(b['brawlers_' + s] || []).includes(brawler)) return;
        games++;
        const won = b.winner === b['team_' + s];
        if (won) wins++;
        new Set(b['brawlers_' + o] || []).forEach(e => {
          if (!e || e === brawler) return;
          const r = matchups.get(e) || { games: 0, wins: 0 };
          r.games++; if (won) r.wins++; matchups.set(e, r);
        });
      });
    });
    const base = games ? wins / games : 0;
    const candidates = [...matchups].map(([name, r]) => {
      const adjusted = (r.wins + base * 8) / (r.games + 8);
      return { name, ...r, winRate: r.wins / r.games, adjusted, drop: base - adjusted,
        pickRate: (popularity.get(name) || 0) / (mapSides || 1), confidence: r.games / (r.games + 10) };
    });
    const eligible = candidates.filter(x => x.games >= 3 && x.drop > 0);
    const maxDrop = Math.max(0, ...eligible.map(x => x.drop));
    const maxPick = Math.max(0, ...eligible.map(x => x.pickRate));
    candidates.forEach(x => {
      x.score = x.games >= 3 && x.drop > 0
        ? 100 * (0.5 * x.drop / maxDrop + 0.5 * x.pickRate / maxPick) * x.confidence : 0;
    });
    candidates.sort((a, b) => b.score - a.score || b.games - a.games || a.name.localeCompare(b.name));
    return { games, wins, base, mapSides, matchups: candidates, bans: candidates.filter(x => x.score > 0).slice(0, 3) };
  }
  root.BanAnalysis = { sides, openPerformance, classifyOpen, recommend };
})(globalThis);