import React, { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import { 
  Trophy, Settings, Users, LogIn, LogOut, Save, Upload, Download, 
  Moon, Sun, CheckCircle, Loader 
} from 'lucide-react';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseAnonKey);

const ADMIN_PASSWORD = "admin2026";

const GROUPS = {
  A: ['Meksyk', 'RPA', 'Korea Południowa', 'Czechy'],
  B: ['Kanada', 'Bośnia i Hercegowina', 'Katar', 'Szwajcaria'],
  C: ['Brazylia', 'Maroko', 'Haiti', 'Szkocja'],
  D: ['USA', 'Paragwaj', 'Australia', 'Turcja'],
  E: ['Niemcy', 'Curaçao', 'Wybrzeże Kości Słoniowej', 'Ekwador'],
  F: ['Holandia', 'Japonia', 'Szwecja', 'Tunezja'],
  G: ['Belgia', 'Egipt', 'Iran', 'Nowa Zelandia'],
  H: ['Hiszpania', 'Republika Zielonego Przylądka', 'Arabia Saudyjska', 'Urugwaj'],
  I: ['Francja', 'Senegal', 'Irak', 'Norwegia'],
  J: ['Argentyna', 'Algieria', 'Austria', 'Jordania'],
  K: ['Portugalia', 'DR Kongo', 'Uzbekistan', 'Kolumbia'],
  L: ['Anglia', 'Chorwacja', 'Ghana', 'Panama']
};

const generateGroupMatches = () => {
  let matchId = 1;
  const groupMatches = [];
  for (const [groupName, teams] of Object.entries(GROUPS)) {
    const pairings = [[0,1], [2,3], [0,2], [3,1], [3,0], [1,2]];
    pairings.forEach(pair => {
      groupMatches.push({
        id: matchId++, stage: `Grupa ${groupName}`, group: groupName,
        team1: teams[pair[0]], team2: teams[pair[1]], isKnockout: false
      });
    });
  }
  return groupMatches;
};

const KNOCKOUT_STRUCTURE = [
  { id: 73, stage: '1/16', team1: '1A', team2: '3 C/D/E/F', nextMatchId: 89, isKnockout: true },
  { id: 74, stage: '1/16', team1: '2B', team2: '2E', nextMatchId: 89, isKnockout: true },
  { id: 75, stage: '1/16', team1: '1C', team2: '3 A/B/D/F', nextMatchId: 90, isKnockout: true },
  { id: 76, stage: '1/16', team1: '1D', team2: '3 A/B/C/E/F', nextMatchId: 90, isKnockout: true },
  { id: 77, stage: '1/16', team1: '1E', team2: '3 A/B/C/D/F', nextMatchId: 91, isKnockout: true },
  { id: 78, stage: '1/16', team1: '2A', team2: '2F', nextMatchId: 91, isKnockout: true },
  { id: 79, stage: '1/16', team1: '1F', team2: '3 A/B/C/D/E', nextMatchId: 92, isKnockout: true },
  { id: 80, stage: '1/16', team1: '2C', team2: '2D', nextMatchId: 92, isKnockout: true },
  { id: 81, stage: '1/16', team1: '1G', team2: '3 H/I/J/K', nextMatchId: 93, isKnockout: true },
  { id: 82, stage: '1/16', team1: '2H', team2: '2K', nextMatchId: 93, isKnockout: true },
  { id: 83, stage: '1/16', team1: '1H', team2: '3 G/I/J/L', nextMatchId: 94, isKnockout: true },
  { id: 84, stage: '1/16', team1: '1I', team2: '3 G/H/J/K/L', nextMatchId: 94, isKnockout: true },
  { id: 85, stage: '1/16', team1: '1J', team2: '3 G/H/I/K/L', nextMatchId: 95, isKnockout: true },
  { id: 86, stage: '1/16', team1: '2G', team2: '2L', nextMatchId: 95, isKnockout: true },
  { id: 87, stage: '1/16', team1: '1K', team2: '3 G/H/I/J/L', nextMatchId: 96, isKnockout: true },
  { id: 88, stage: '1/16', team1: '2I', team2: '2J', nextMatchId: 96, isKnockout: true },
  { id: 89, stage: '1/8', team1: 'Zwycięzca 73', team2: 'Zwycięzca 74', nextMatchId: 97, isKnockout: true },
  { id: 90, stage: '1/8', team1: 'Zwycięzca 75', team2: 'Zwycięzca 76', nextMatchId: 97, isKnockout: true },
  { id: 91, stage: '1/8', team1: 'Zwycięzca 77', team2: 'Zwycięzca 78', nextMatchId: 98, isKnockout: true },
  { id: 92, stage: '1/8', team1: 'Zwycięzca 79', team2: 'Zwycięzca 80', nextMatchId: 98, isKnockout: true },
  { id: 93, stage: '1/8', team1: 'Zwycięzca 81', team2: 'Zwycięzca 82', nextMatchId: 99, isKnockout: true },
  { id: 94, stage: '1/8', team1: 'Zwycięzca 83', team2: 'Zwycięzca 84', nextMatchId: 99, isKnockout: true },
  { id: 95, stage: '1/8', team1: 'Zwycięzca 85', team2: 'Zwycięzca 86', nextMatchId: 100, isKnockout: true },
  { id: 96, stage: '1/8', team1: 'Zwycięzca 87', team2: 'Zwycięzca 88', nextMatchId: 100, isKnockout: true },
  { id: 97, stage: '1/4', team1: 'Zwycięzca 89', team2: 'Zwycięzca 90', nextMatchId: 101, isKnockout: true },
  { id: 98, stage: '1/4', team1: 'Zwycięzca 91', team2: 'Zwycięzca 92', nextMatchId: 101, isKnockout: true },
  { id: 99, stage: '1/4', team1: 'Zwycięzca 93', team2: 'Zwycięzca 94', nextMatchId: 102, isKnockout: true },
  { id: 100, stage: '1/4', team1: 'Zwycięzca 95', team2: 'Zwycięzca 96', nextMatchId: 102, isKnockout: true },
  { id: 101, stage: '1/2', team1: 'Zwycięzca 97', team2: 'Zwycięzca 98', nextMatchId: 104, nextLoserMatchId: 103, isKnockout: true },
  { id: 102, stage: '1/2', team1: 'Zwycięzca 99', team2: 'Zwycięzca 100', nextMatchId: 104, nextLoserMatchId: 103, isKnockout: true },
  { id: 103, stage: '3. Miejsce', team1: 'Przegrany 101', team2: 'Przegrany 102', nextMatchId: null, isKnockout: true },
  { id: 104, stage: 'Finał', team1: 'Zwycięzca 101', team2: 'Zwycięzca 102', nextMatchId: null, isKnockout: true }
];

const FULL_MATCH_STRUCTURE = [...generateGroupMatches(), ...KNOCKOUT_STRUCTURE].map(m => ({ ...m, score1: null, score2: null, advancingTeam: null, isFinished: false }));

const useLocalPref = (key, initialValue) => {
  const [value, setValue] = useState(() => {
    try { return window.localStorage.getItem(key) ? JSON.parse(window.localStorage.getItem(key)) : initialValue; }
    catch { return initialValue; }
  });
  useEffect(() => { window.localStorage.setItem(key, JSON.stringify(value)); }, [key, value]);
  return [value, setValue];
};

export default function App() {
  const [isDark, setIsDark] = useLocalPref('wc_dark_mode', true);
  const [currentUser, setCurrentUser] = useLocalPref('wc_current_user', null);
  
  const [db, setDb] = useState({ users: [], matches: [], predictions: [] });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [activeTab, setActiveTab] = useState('ranking');
  const [loginPass, setLoginPass] = useState('');
  const [newUserName, setNewUserName] = useState('');
  const [selectedMatch, setSelectedMatch] = useState(null);

  useEffect(() => {
    if (isDark) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [isDark]);

  useEffect(() => {
    const fetchGameState = async () => {
      const { data, error } = await supabase.from('gamestate').select('data').eq('id', 1).single();
      
      if (error || !data) {
        setDb({ users: [], matches: FULL_MATCH_STRUCTURE, predictions: [] });
        setLoading(false);
        return;
      }

      const parsedData = data.data;
      let initializedMatches = parsedData.matches?.length ? parsedData.matches : FULL_MATCH_STRUCTURE;
      if (initializedMatches.length < 104) {
        initializedMatches = FULL_MATCH_STRUCTURE.map(baseMatch => {
          const existing = initializedMatches.find(m => m.id === baseMatch.id);
          return existing ? { ...baseMatch, ...existing } : baseMatch;
        });
      }
      
      setDb({
        users: parsedData.users || [],
        matches: initializedMatches,
        predictions: parsedData.predictions || []
      });
      setLoading(false);
    };

    fetchGameState();
  }, []);

  const updateDb = async (newData) => {
    setSaving(true);
    setDb(newData);
    await supabase.from('gamestate').update({ data: newData }).eq('id', 1);
    setSaving(false);
  };

  const handleAdminLogin = () => {
    if (loginPass === ADMIN_PASSWORD) { setCurrentUser('admin'); setLoginPass(''); }
    else alert('Nieprawidłowe hasło');
  };

  const handleAddUser = () => {
    if (!newUserName.trim()) return;
    updateDb({ ...db, users: [...db.users, { id: Date.now().toString(), name: newUserName.trim() }] });
    setNewUserName('');
  };

  const handleLogout = () => setCurrentUser(null);

  const calculatePoints = (userId) => {
    let points = 0;
    db.matches.filter(m => m.isFinished).forEach(match => {
      const pred = db.predictions.find(p => p.userId === userId && p.matchId === match.id);
      if (!pred) return;
      const r1 = parseInt(match.score1), r2 = parseInt(match.score2);
      const p1 = parseInt(pred.score1), p2 = parseInt(pred.score2);
      if (r1 === p1 && r2 === p2) points += 3;
      else if ((r1 > r2 && p1 > p2) || (r1 < r2 && p1 < p2) || (r1 === r2 && p1 === p2)) points += 1;
      if (match.isKnockout && match.advancingTeam && pred.advancingTeam && match.advancingTeam === pred.advancingTeam) points += 1;
    });
    return points;
  };

  const handleMatchSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const score1 = formData.get('score1'), score2 = formData.get('score2'), advTeam = formData.get('advancingTeam');
    
    if (currentUser === 'admin') {
      const newTeam1 = formData.get('team1Name'), newTeam2 = formData.get('team2Name');
      updateDb({
        ...db,
        matches: db.matches.map(m => m.id === selectedMatch.id ? {
          ...m, team1: newTeam1 || m.team1, team2: newTeam2 || m.team2,
          score1: score1 !== '' ? score1 : null, score2: score2 !== '' ? score2 : null,
          advancingTeam: advTeam || null, isFinished: score1 !== '' && score2 !== ''
        } : m)
      });
    } else {
      const filtered = db.predictions.filter(p => !(p.userId === currentUser && p.matchId === selectedMatch.id));
      updateDb({
        ...db,
        predictions: [...filtered, { userId: currentUser, matchId: selectedMatch.id, score1, score2, advancingTeam: advTeam || null }]
      });
    }
    setSelectedMatch(null);
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100"><Loader className="animate-spin mr-2"/> Ładowanie bazy danych Supabase...</div>;

  const MatchCard = ({ match }) => {
    const pred = (currentUser !== 'admin' && currentUser) ? db.predictions.find(p => p.userId === currentUser && p.matchId === match.id) : null;
    return (
      <div onClick={() => setSelectedMatch(match)} className="bg-white dark:bg-gray-800 p-3 rounded-lg shadow cursor-pointer border border-gray-200 dark:border-gray-700 hover:border-blue-500 transition-colors text-sm w-48 shrink-0 flex flex-col justify-between">
        <div className="flex justify-between items-center text-xs text-gray-500 dark:text-gray-400 mb-2"><span>Mecz {match.id}</span><span className="font-bold">{match.stage}</span></div>
        <div className="flex justify-between items-center mb-1"><span className="font-semibold truncate pr-2">{match.team1}</span><span className="bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">{match.score1 !== null ? match.score1 : '-'}</span></div>
        <div className="flex justify-between items-center"><span className="font-semibold truncate pr-2">{match.team2}</span><span className="bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">{match.score2 !== null ? match.score2 : '-'}</span></div>
        {match.advancingTeam && <div className="mt-2 text-xs text-green-600 dark:text-green-400 font-bold flex items-center"><CheckCircle size={12} className="mr-1" /> {match.advancingTeam}</div>}
        {pred && currentUser !== 'admin' && <div className="mt-2 pt-2 border-t border-gray-200 dark:border-gray-600 text-xs text-blue-600 dark:text-blue-400 font-medium">Twój typ: {pred.score1}:{pred.score2} {pred.advancingTeam && `(${pred.advancingTeam})`}</div>}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 font-sans">
      <header className="bg-blue-600 dark:bg-blue-800 text-white p-4 shadow-md sticky top-0 z-20">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-bold flex items-center gap-2"><Trophy size={24} /> Typer MŚ 2026</h1>
            {saving && <span className="text-xs bg-white/20 px-2 py-1 rounded flex items-center gap-1"><Loader size={12} className="animate-spin"/> Zapis</span>}
          </div>
          <div className="flex items-center gap-4">
            <button onClick={() => setIsDark(!isDark)} className="p-2 bg-blue-700 dark:bg-blue-900 rounded-full">{isDark ? <Sun size={18} /> : <Moon size={18} />}</button>
            {currentUser ? (
              <div className="flex items-center gap-3">
                <span className="font-semibold text-sm">{currentUser === 'admin' ? 'Administrator' : db.users.find(u => u.id === currentUser)?.name}</span>
                <button onClick={handleLogout} className="flex items-center gap-1 bg-red-500 hover:bg-red-600 px-3 py-1.5 rounded text-sm"><LogOut size={16} /> Wyloguj</button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <select className="bg-white text-gray-900 px-3 py-1.5 rounded text-sm outline-none" onChange={(e) => setCurrentUser(e.target.value)} defaultValue="">
                  <option value="" disabled>Wybierz gracza...</option>
                  {db.users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                </select>
                <div className="flex items-center bg-blue-700 dark:bg-blue-900 rounded px-2">
                  <input type="password" placeholder="Hasło admina" className="bg-transparent text-white placeholder-blue-300 w-28 px-2 py-1.5 text-sm outline-none" value={loginPass} onChange={(e) => setLoginPass(e.target.value)} />
                  <button onClick={handleAdminLogin} className="p-1"><LogIn size={18} /></button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      <nav className="bg-white dark:bg-gray-800 shadow-sm mb-6 border-b border-gray-200 dark:border-gray-700 overflow-x-auto">
        <div className="max-w-7xl mx-auto flex">
          {['ranking', 'groups', 'tree', ...(currentUser === 'admin' ? ['admin'] : [])].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)} className={`px-6 py-4 text-sm font-medium border-b-2 whitespace-nowrap capitalize ${activeTab === tab ? 'border-blue-500 text-blue-600 dark:text-blue-400' : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}>
              {tab === 'admin' ? 'Panel Administratora' : tab === 'groups' ? 'Faza Grupowa' : tab === 'tree' ? 'Drzewko Pucharowe' : tab}
            </button>
          ))}
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 pb-12">
        {activeTab === 'ranking' && (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden border border-gray-200 dark:border-gray-700">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-sm uppercase"><th className="p-4">Pozycja</th><th className="p-4">Gracz</th><th className="p-4 text-right">Punkty</th></tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {db.users.map(u => ({ ...u, points: calculatePoints(u.id) })).sort((a, b) => b.points - a.points).map((u, i) => (
                  <tr key={u.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50">
                    <td className="p-4 font-bold text-gray-500">{i + 1}</td><td className="p-4 font-medium">{u.name}</td><td className="p-4 text-right font-bold text-blue-600 dark:text-blue-400">{u.points}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'groups' && (
          <div className="space-y-6">
            {Object.keys(GROUPS).map(groupName => (
              <div key={groupName} className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow border border-gray-200 dark:border-gray-700">
                <h3 className="text-xl font-bold mb-4 border-b border-gray-200 dark:border-gray-700 pb-2">Grupa {groupName}</h3>
                <div className="flex flex-wrap gap-4">{db.matches.filter(m => m.group === groupName).map(m => <MatchCard key={m.id} match={m} />)}</div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'tree' && (
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow overflow-x-auto border border-gray-200 dark:border-gray-700">
            <div className="flex gap-12 pb-8 min-w-max items-start">
              {['1/16', '1/8', '1/4', '1/2'].map(stage => (
                <div key={stage} className="flex flex-col gap-4 min-w-[200px]">
                  <div className="text-center font-bold text-gray-700 dark:text-gray-300 py-2 sticky top-0 bg-gray-50 dark:bg-gray-900 z-10">{stage} Finału</div>
                  {db.matches.filter(m => m.stage === stage).map(m => <MatchCard key={m.id} match={m} />)}
                </div>
              ))}
              <div className="flex flex-col gap-12 min-w-[200px]">
                <div><div className="text-center font-bold text-yellow-600 dark:text-yellow-500 py-2 sticky top-0">Finał</div>{db.matches.filter(m => m.stage === 'Finał').map(m => <MatchCard key={m.id} match={m} />)}</div>
                <div><div className="text-center font-bold text-gray-500 py-2 sticky top-0">O 3. miejsce</div>{db.matches.filter(m => m.stage === '3. Miejsce').map(m => <MatchCard key={m.id} match={m} />)}</div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'admin' && currentUser === 'admin' && (
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow border border-gray-200 dark:border-gray-700">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2"><Users size={20} /> Zarządzanie Graczami</h3>
            <div className="flex gap-2">
              <input type="text" value={newUserName} onChange={(e) => setNewUserName(e.target.value)} placeholder="Nazwa gracza" className="border dark:border-gray-600 bg-transparent px-4 py-2 rounded focus:outline-none focus:border-blue-500 flex-1"/>
              <button onClick={handleAddUser} className="bg-blue-600 text-white px-6 py-2 rounded">Dodaj</button>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">{db.users.map(u => <span key={u.id} className="bg-gray-100 dark:bg-gray-700 px-3 py-1 rounded border dark:border-gray-600">{u.name}</span>)}</div>
          </div>
        )}
      </main>

      {selectedMatch && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-md w-full overflow-hidden border border-gray-200 dark:border-gray-700">
            <div className="p-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 flex justify-between"><h3 className="font-bold">Mecz {selectedMatch.id}</h3><button onClick={() => setSelectedMatch(null)} className="text-gray-500 hover:text-red-500 text-xl">&times;</button></div>
            <form onSubmit={handleMatchSubmit} className="p-6">
              {currentUser === 'admin' && (
                <div className="mb-4 flex gap-2"><input name="team1Name" defaultValue={selectedMatch.team1} className="w-full bg-white dark:bg-gray-700 border rounded px-2 py-1 text-sm outline-none" /><input name="team2Name" defaultValue={selectedMatch.team2} className="w-full bg-white dark:bg-gray-700 border rounded px-2 py-1 text-sm outline-none" /></div>
              )}
              <div className="flex justify-between items-center mb-6">
                <div className="text-center w-1/3 font-bold truncate">{selectedMatch.team1}</div>
                <div className="flex gap-2 items-center">
                  <input type="number" name="score1" min="0" required defaultValue={currentUser === 'admin' ? selectedMatch.score1 ?? '' : (db.predictions.find(p => p.userId === currentUser && p.matchId === selectedMatch.id)?.score1 ?? '')} className="w-14 text-center text-xl bg-gray-100 dark:bg-gray-700 border rounded py-2 outline-none" />
                  <span className="font-bold">:</span>
                  <input type="number" name="score2" min="0" required defaultValue={currentUser === 'admin' ? selectedMatch.score2 ?? '' : (db.predictions.find(p => p.userId === currentUser && p.matchId === selectedMatch.id)?.score2 ?? '')} className="w-14 text-center text-xl bg-gray-100 dark:bg-gray-700 border rounded py-2 outline-none" />
                </div>
                <div className="text-center w-1/3 font-bold truncate">{selectedMatch.team2}</div>
              </div>
              {selectedMatch.isKnockout && (
                <select name="advancingTeam" required defaultValue={currentUser === 'admin' ? selectedMatch.advancingTeam ?? '' : (db.predictions.find(p => p.userId === currentUser && p.matchId === selectedMatch.id)?.advancingTeam ?? '')} className="w-full mb-6 bg-gray-50 dark:bg-gray-700 border rounded px-3 py-2 outline-none">
                  <option value="" disabled>Wybierz awans...</option><option value={selectedMatch.team1}>{selectedMatch.team1}</option><option value={selectedMatch.team2}>{selectedMatch.team2}</option>
                </select>
              )}
              <button type="submit" disabled={saving} className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded flex justify-center gap-2"><Save size={20} /> {saving ? 'Zapisywanie...' : 'Zapisz'}</button>
            </form>
            <div className="p-6 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 max-h-48 overflow-y-auto">
              <h4 className="text-sm font-bold mb-3 flex items-center gap-2"><Users size={16} /> Typy innych</h4>
              <ul className="space-y-2">
                {db.predictions.filter(p => p.matchId === selectedMatch.id).map(p => (
                  <li key={p.userId} className="flex justify-between items-center text-sm border-b dark:border-gray-700 pb-1"><span>{db.users.find(u => u.id === p.userId)?.name}</span><span className="font-mono bg-gray-200 dark:bg-gray-700 px-2 rounded">{p.score1}:{p.score2} {p.advancingTeam && `(${p.advancingTeam})`}</span></li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}