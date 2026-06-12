import React, { useState, useEffect } from 'react';
import { 
  Trophy, Settings, Users, LogIn, LogOut, Save, Upload, Download, 
  Moon, Sun, ChevronRight, Edit2, CheckCircle 
} from 'lucide-react';

/* CHAIN OF THOUGHT - ARCHITEKTURA I STAN
  1. Stan aplikacji (localStorage):
     - `wc_users`: [{ id, name }]
     - `wc_matches`: [{ id, stage, team1, team2, score1, score2, advancingTeam, isFinished, isKnockout }]
     - `wc_predictions`: [{ userId, matchId, score1, score2, advancingTeam }]
  2. Inicjalizacja:
     Wbudowana struktura meczów 73-104 (Faza pucharowa). Faza grupowa jest uproszczona lub dodawana ręcznie przez admina dla zachowania czytelności, ale drzewko pucharowe to priorytet.
  3. Punktacja:
     Iteracja po meczach `isFinished == true`.
     Dla każdego usera:
       - Pobierz jego typ dla tego meczu.
       - Brak typu = 0 pkt.
       - Trafienie w punkt (score1 == pred1 && score2 == pred2) = 3 pkt.
       - else Różnica bramek ((s1>s2 && p1>p2) || (s1<s2 && p1<p2) || (s1==s2 && p1==p2)) = 1 pkt.
       - Faza pucharowa (isKnockout): jeśli `match.advancingTeam == pred.advancingTeam` = +1 pkt.
*/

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
        id: matchId++,
        stage: `Grupa ${groupName}`,
        group: groupName,
        team1: teams[pair[0]],
        team2: teams[pair[1]],
        isKnockout: false
      });
    });
  }
  return groupMatches;
};

const KNOCKOUT_STRUCTURE = [
  // 1/16 Finału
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
  // 1/8 Finału
  { id: 89, stage: '1/8', team1: 'Zwycięzca 73', team2: 'Zwycięzca 74', nextMatchId: 97, isKnockout: true },
  { id: 90, stage: '1/8', team1: 'Zwycięzca 75', team2: 'Zwycięzca 76', nextMatchId: 97, isKnockout: true },
  { id: 91, stage: '1/8', team1: 'Zwycięzca 77', team2: 'Zwycięzca 78', nextMatchId: 98, isKnockout: true },
  { id: 92, stage: '1/8', team1: 'Zwycięzca 79', team2: 'Zwycięzca 80', nextMatchId: 98, isKnockout: true },
  { id: 93, stage: '1/8', team1: 'Zwycięzca 81', team2: 'Zwycięzca 82', nextMatchId: 99, isKnockout: true },
  { id: 94, stage: '1/8', team1: 'Zwycięzca 83', team2: 'Zwycięzca 84', nextMatchId: 99, isKnockout: true },
  { id: 95, stage: '1/8', team1: 'Zwycięzca 85', team2: 'Zwycięzca 86', nextMatchId: 100, isKnockout: true },
  { id: 96, stage: '1/8', team1: 'Zwycięzca 87', team2: 'Zwycięzca 88', nextMatchId: 100, isKnockout: true },
  // Ćwierćfinały
  { id: 97, stage: '1/4', team1: 'Zwycięzca 89', team2: 'Zwycięzca 90', nextMatchId: 101, isKnockout: true },
  { id: 98, stage: '1/4', team1: 'Zwycięzca 91', team2: 'Zwycięzca 92', nextMatchId: 101, isKnockout: true },
  { id: 99, stage: '1/4', team1: 'Zwycięzca 93', team2: 'Zwycięzca 94', nextMatchId: 102, isKnockout: true },
  { id: 100, stage: '1/4', team1: 'Zwycięzca 95', team2: 'Zwycięzca 96', nextMatchId: 102, isKnockout: true },
  // Półfinały
  { id: 101, stage: '1/2', team1: 'Zwycięzca 97', team2: 'Zwycięzca 98', nextMatchId: 104, nextLoserMatchId: 103, isKnockout: true },
  { id: 102, stage: '1/2', team1: 'Zwycięzca 99', team2: 'Zwycięzca 100', nextMatchId: 104, nextLoserMatchId: 103, isKnockout: true },
  // O 3 miejsce
  { id: 103, stage: '3. Miejsce', team1: 'Przegrany 101', team2: 'Przegrany 102', nextMatchId: null, isKnockout: true },
  // Finał
  { id: 104, stage: 'Finał', team1: 'Zwycięzca 101', team2: 'Zwycięzca 102', nextMatchId: null, isKnockout: true }
];

const FULL_MATCH_STRUCTURE = [...generateGroupMatches(), ...KNOCKOUT_STRUCTURE].map(m => ({ ...m, score1: null, score2: null, advancingTeam: null, isFinished: false }));

const useLocalStorage = (key, initialValue) => {
  const [value, setValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      return initialValue;
    }
  });

  useEffect(() => {
    window.localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);

  return [value, setValue];
};

export default function App() {
  const [isDark, setIsDark] = useLocalStorage('wc_dark_mode', true);
  const [currentUser, setCurrentUser] = useLocalStorage('wc_current_user', null);
  const [users, setUsers] = useLocalStorage('wc_users', []);
  const [matches, setMatches] = useLocalStorage('wc_matches', FULL_MATCH_STRUCTURE);
  const [predictions, setPredictions] = useLocalStorage('wc_predictions', []);

  useEffect(() => {
    if (matches.length < 104) {
      setMatches(FULL_MATCH_STRUCTURE.map(baseMatch => {
        const existing = matches.find(m => m.id === baseMatch.id);
        return existing ? { ...baseMatch, ...existing } : baseMatch;
      }));
    }
  }, [matches, setMatches]);

  const [activeTab, setActiveTab] = useState('ranking');
  const [loginPass, setLoginPass] = useState('');
  const [newUserName, setNewUserName] = useState('');
  const [selectedMatch, setSelectedMatch] = useState(null);

  // Toggle Theme
  useEffect(() => {
    if (isDark) document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [isDark]);

  // Auth & User Management
  const handleAdminLogin = () => {
    if (loginPass === ADMIN_PASSWORD) {
      setCurrentUser('admin');
      setLoginPass('');
    } else {
      alert('Nieprawidłowe hasło');
    }
  };

  const handleAddUser = () => {
    if (!newUserName.trim()) return;
    const newUser = { id: Date.now().toString(), name: newUserName.trim() };
    setUsers([...users, newUser]);
    setNewUserName('');
  };

  const handleLogout = () => setCurrentUser(null);

  // Data Management
  const exportData = () => {
    const data = { users, matches, predictions };
    const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'wc2026_backup.json';
    a.click();
  };

  const importData = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        if (data.users && data.matches && data.predictions) {
          setUsers(data.users);
          setMatches(data.matches);
          setPredictions(data.predictions);
          alert('Dane zaimportowane poprawnie.');
        } else {
          alert('Błędny format pliku.');
        }
      } catch (err) {
        alert('Błąd odczytu pliku.');
      }
    };
    reader.readAsText(file);
  };

  // Scoring Logic
  const calculatePoints = (userId) => {
    let points = 0;
    matches.filter(m => m.isFinished).forEach(match => {
      const pred = predictions.find(p => p.userId === userId && p.matchId === match.id);
      if (!pred) return;

      const real1 = parseInt(match.score1);
      const real2 = parseInt(match.score2);
      const p1 = parseInt(pred.score1);
      const p2 = parseInt(pred.score2);

      // Wynik punktowy
      if (real1 === p1 && real2 === p2) {
        points += 3;
      } else {
        const realDiff = real1 - real2;
        const pDiff = p1 - p2;
        if ((realDiff > 0 && pDiff > 0) || (realDiff < 0 && pDiff < 0) || (realDiff === 0 && pDiff === 0)) {
          points += 1;
        }
      }

      // Bonus za awans
      if (match.isKnockout && match.advancingTeam && pred.advancingTeam) {
        if (match.advancingTeam === pred.advancingTeam) {
          points += 1;
        }
      }
    });
    return points;
  };

  const getRanking = () => {
    return users.map(u => ({ ...u, points: calculatePoints(u.id) })).sort((a, b) => b.points - a.points);
  };

  // Match Modal Handlers
  const handleMatchSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const score1 = formData.get('score1');
    const score2 = formData.get('score2');
    const advTeam = formData.get('advancingTeam');
    
    if (currentUser === 'admin') {
      // Update real match result
      const newTeam1 = formData.get('team1Name');
      const newTeam2 = formData.get('team2Name');

      setMatches(matches.map(m => {
        if (m.id === selectedMatch.id) {
          return {
            ...m,
            team1: newTeam1 || m.team1,
            team2: newTeam2 || m.team2,
            score1: score1 !== '' ? score1 : null,
            score2: score2 !== '' ? score2 : null,
            advancingTeam: advTeam || null,
            isFinished: score1 !== '' && score2 !== ''
          };
        }
        return m;
      }));
    } else {
      // Update user prediction
      const newPred = {
        userId: currentUser,
        matchId: selectedMatch.id,
        score1: score1,
        score2: score2,
        advancingTeam: advTeam || null
      };
      
      const filtered = predictions.filter(p => !(p.userId === currentUser && p.matchId === selectedMatch.id));
      setPredictions([...filtered, newPred]);
    }
    setSelectedMatch(null);
  };

  // UI Components
  const MatchCard = ({ match }) => {
    let pred = null;
    if (currentUser !== 'admin' && currentUser) {
      pred = predictions.find(p => p.userId === currentUser && p.matchId === match.id);
    }

    return (
      <div 
        onClick={() => setSelectedMatch(match)}
        className="bg-white dark:bg-gray-800 p-3 rounded-lg shadow cursor-pointer border border-gray-200 dark:border-gray-700 hover:border-blue-500 transition-colors text-sm w-48 shrink-0 flex flex-col justify-between"
      >
        <div className="flex justify-between items-center text-xs text-gray-500 dark:text-gray-400 mb-2">
          <span>Mecz {match.id}</span>
          <span className="font-bold">{match.stage}</span>
        </div>
        
        <div className="flex justify-between items-center mb-1">
          <span className="font-semibold truncate pr-2 dark:text-white">{match.team1}</span>
          <span className="bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded dark:text-white">
            {match.score1 !== null ? match.score1 : '-'}
          </span>
        </div>
        <div className="flex justify-between items-center">
          <span className="font-semibold truncate pr-2 dark:text-white">{match.team2}</span>
          <span className="bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded dark:text-white">
            {match.score2 !== null ? match.score2 : '-'}
          </span>
        </div>
        
        {match.advancingTeam && (
          <div className="mt-2 text-xs text-green-600 dark:text-green-400 font-bold flex items-center">
            <CheckCircle size={12} className="mr-1" /> Awans: {match.advancingTeam}
          </div>
        )}

        {pred && currentUser !== 'admin' && (
          <div className="mt-2 pt-2 border-t border-gray-200 dark:border-gray-600 text-xs dark:text-blue-300 text-blue-700">
            Twój typ: {pred.score1} : {pred.score2} {pred.advancingTeam && `(${pred.advancingTeam})`}
          </div>
        )}
      </div>
    );
  };

  const TreeColumn = ({ title, stageMatches }) => (
    <div className="flex flex-col gap-4 min-w-[200px]">
      <div className="text-center font-bold text-gray-700 dark:text-gray-300 py-2 sticky top-0 bg-gray-50 dark:bg-gray-900 z-10">
        {title}
      </div>
      {stageMatches.map(m => <MatchCard key={m.id} match={m} />)}
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 font-sans transition-colors duration-200">
      
      {/* HEADER */}
      <header className="bg-blue-600 dark:bg-blue-800 text-white p-4 shadow-md sticky top-0 z-20">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Trophy size={24} />
            <h1 className="text-xl font-bold tracking-tight">Typer MŚ 2026</h1>
          </div>
          
          <div className="flex items-center gap-4">
            <button onClick={() => setIsDark(!isDark)} className="p-2 bg-blue-700 dark:bg-blue-900 rounded-full hover:bg-blue-500 transition">
              {isDark ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            
            {currentUser ? (
              <div className="flex items-center gap-3">
                <span className="font-semibold text-sm">
                  {currentUser === 'admin' ? 'Administrator' : users.find(u => u.id === currentUser)?.name}
                </span>
                <button onClick={handleLogout} className="flex items-center gap-1 bg-red-500 hover:bg-red-600 px-3 py-1.5 rounded text-sm transition">
                  <LogOut size={16} /> Wyloguj
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <select 
                  className="bg-white text-gray-900 px-3 py-1.5 rounded text-sm outline-none"
                  onChange={(e) => setCurrentUser(e.target.value)}
                  defaultValue=""
                >
                  <option value="" disabled>Wybierz gracza...</option>
                  {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
                </select>
                <div className="flex items-center bg-blue-700 dark:bg-blue-900 rounded px-2">
                  <input 
                    type="password" 
                    placeholder="Hasło admina" 
                    className="bg-transparent text-white placeholder-blue-300 w-28 px-2 py-1.5 text-sm outline-none"
                    value={loginPass}
                    onChange={(e) => setLoginPass(e.target.value)}
                  />
                  <button onClick={handleAdminLogin} className="p-1 hover:text-blue-300">
                    <LogIn size={18} />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* NAVIGATION */}
      <nav className="bg-white dark:bg-gray-800 shadow-sm mb-6 border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto flex overflow-x-auto">
          <button 
            onClick={() => setActiveTab('ranking')}
            className={`px-6 py-4 text-sm font-medium border-b-2 whitespace-nowrap ${activeTab === 'ranking' ? 'border-blue-500 text-blue-600 dark:text-blue-400' : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}
          >
            Ranking
          </button>
          <button 
            onClick={() => setActiveTab('groups')}
            className={`px-6 py-4 text-sm font-medium border-b-2 whitespace-nowrap ${activeTab === 'groups' ? 'border-blue-500 text-blue-600 dark:text-blue-400' : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}
          >
            Faza Grupowa
          </button>
          <button 
            onClick={() => setActiveTab('tree')}
            className={`px-6 py-4 text-sm font-medium border-b-2 whitespace-nowrap ${activeTab === 'tree' ? 'border-blue-500 text-blue-600 dark:text-blue-400' : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}
          >
            Drzewko Pucharowe
          </button>
          {currentUser === 'admin' && (
            <button 
              onClick={() => setActiveTab('admin')}
              className={`px-6 py-4 text-sm font-medium border-b-2 whitespace-nowrap ${activeTab === 'admin' ? 'border-blue-500 text-blue-600 dark:text-blue-400' : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}
            >
              Panel Administratora
            </button>
          )}
        </div>
      </nav>

      {/* MAIN CONTENT */}
      <main className="max-w-7xl mx-auto px-4 pb-12">
        
        {/* TAB: RANKING */}
        {activeTab === 'ranking' && (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden border border-gray-200 dark:border-gray-700">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
              <h2 className="text-xl font-bold flex items-center gap-2"><Trophy className="text-yellow-500" /> Aktualny Ranking</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-sm uppercase">
                    <th className="p-4 font-semibold">Pozycja</th>
                    <th className="p-4 font-semibold">Gracz</th>
                    <th className="p-4 font-semibold text-right">Punkty</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {getRanking().map((user, index) => (
                    <tr key={user.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition">
                      <td className="p-4 font-bold text-gray-500">{index + 1}</td>
                      <td className="p-4 font-medium">{user.name}</td>
                      <td className="p-4 text-right font-bold text-blue-600 dark:text-blue-400">{user.points}</td>
                    </tr>
                  ))}
                  {users.length === 0 && (
                    <tr><td colSpan="3" className="p-8 text-center text-gray-500">Brak graczy. Poproś admina o dodanie kont.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB: GROUPS */}
        {activeTab === 'groups' && (
          <div className="space-y-6">
            {Object.keys(GROUPS).map(groupName => (
              <div key={groupName} className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow border border-gray-200 dark:border-gray-700">
                <h3 className="text-xl font-bold mb-4 border-b border-gray-200 dark:border-gray-700 pb-2">Grupa {groupName}</h3>
                <div className="flex flex-wrap gap-4">
                  {matches.filter(m => m.group === groupName).map(m => <MatchCard key={m.id} match={m} />)}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB: TREE */}
        {activeTab === 'tree' && (
          <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow overflow-x-auto border border-gray-200 dark:border-gray-700">
            <div className="flex gap-12 pb-8 min-w-max items-start relative">
              <TreeColumn title="1/16 Finału" stageMatches={matches.filter(m => m.stage === '1/16')} />
              <TreeColumn title="1/8 Finału" stageMatches={matches.filter(m => m.stage === '1/8')} />
              <TreeColumn title="Ćwierćfinały" stageMatches={matches.filter(m => m.stage === '1/4')} />
              <TreeColumn title="Półfinały" stageMatches={matches.filter(m => m.stage === '1/2')} />
              <div className="flex flex-col gap-12 min-w-[200px]">
                <div>
                  <div className="text-center font-bold text-yellow-600 dark:text-yellow-500 py-2 sticky top-0">Finał</div>
                  {matches.filter(m => m.stage === 'Finał').map(m => <MatchCard key={m.id} match={m} />)}
                </div>
                <div>
                  <div className="text-center font-bold text-gray-500 py-2 sticky top-0">Mecz o 3. miejsce</div>
                  {matches.filter(m => m.stage === '3. Miejsce').map(m => <MatchCard key={m.id} match={m} />)}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB: ADMIN */}
        {activeTab === 'admin' && currentUser === 'admin' && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow border border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-bold mb-4 flex items-center gap-2"><Users size={20} /> Zarządzanie Graczami</h3>
              <div className="flex gap-2">
                <input 
                  type="text" 
                  value={newUserName} 
                  onChange={(e) => setNewUserName(e.target.value)} 
                  placeholder="Nazwa nowego gracza" 
                  className="border dark:border-gray-600 bg-transparent px-4 py-2 rounded focus:outline-none focus:border-blue-500 flex-1"
                />
                <button onClick={handleAddUser} className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded font-medium transition">
                  Dodaj
                </button>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                {users.map(u => (
                  <span key={u.id} className="bg-gray-100 dark:bg-gray-700 px-3 py-1 rounded text-sm border dark:border-gray-600">
                    {u.name}
                  </span>
                ))}
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow border border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-bold mb-4 flex items-center gap-2"><Settings size={20} /> Zarządzanie Danymi</h3>
              <div className="flex gap-4">
                <button onClick={exportData} className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded transition">
                  <Download size={18} /> Eksportuj JSON
                </button>
                <label className="flex items-center gap-2 bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded cursor-pointer transition">
                  <Upload size={18} /> Importuj JSON
                  <input type="file" accept=".json" className="hidden" onChange={importData} />
                </label>
              </div>
              <p className="text-xs text-gray-500 mt-2">Import nadpisze obecne dane. Zrób kopię zapasową przed importem.</p>
            </div>
          </div>
        )}

      </main>

      {/* MODAL: PREDICTION / RESULT ENTRY */}
      {selectedMatch && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-md w-full overflow-hidden border border-gray-200 dark:border-gray-700">
            <div className="p-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 flex justify-between items-center">
              <h3 className="font-bold">Mecz {selectedMatch.id} - {selectedMatch.stage}</h3>
              <button onClick={() => setSelectedMatch(null)} className="text-gray-500 hover:text-red-500 font-bold text-xl">&times;</button>
            </div>
            
            <form onSubmit={handleMatchSubmit} className="p-6">
              
              {currentUser === 'admin' && (
                <div className="mb-6 p-3 bg-yellow-50 dark:bg-yellow-900/30 rounded border border-yellow-200 dark:border-yellow-700">
                  <p className="text-xs font-bold text-yellow-800 dark:text-yellow-500 mb-2">TRYB ADMINA: Ustaw nazwy drużyn (jeśli znasz awanse)</p>
                  <div className="flex gap-2">
                    <input name="team1Name" defaultValue={selectedMatch.team1} className="w-full bg-white dark:bg-gray-700 border dark:border-gray-600 rounded px-2 py-1 text-sm outline-none" />
                    <input name="team2Name" defaultValue={selectedMatch.team2} className="w-full bg-white dark:bg-gray-700 border dark:border-gray-600 rounded px-2 py-1 text-sm outline-none" />
                  </div>
                </div>
              )}

              <div className="flex justify-between items-center mb-6">
                <div className="text-center w-1/3">
                  <div className="font-bold truncate" title={selectedMatch.team1}>{selectedMatch.team1}</div>
                </div>
                <div className="flex gap-2 items-center">
                  <input 
                    type="number" name="score1" min="0" required
                    defaultValue={currentUser === 'admin' ? selectedMatch.score1 ?? '' : (predictions.find(p => p.userId === currentUser && p.matchId === selectedMatch.id)?.score1 ?? '')}
                    className="w-14 text-center text-xl bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded py-2 outline-none focus:border-blue-500 dark:text-white" 
                  />
                  <span className="font-bold">:</span>
                  <input 
                    type="number" name="score2" min="0" required
                    defaultValue={currentUser === 'admin' ? selectedMatch.score2 ?? '' : (predictions.find(p => p.userId === currentUser && p.matchId === selectedMatch.id)?.score2 ?? '')}
                    className="w-14 text-center text-xl bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded py-2 outline-none focus:border-blue-500 dark:text-white" 
                  />
                </div>
                <div className="text-center w-1/3">
                  <div className="font-bold truncate" title={selectedMatch.team2}>{selectedMatch.team2}</div>
                </div>
              </div>

              {selectedMatch.isKnockout && (
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Drużyna awansująca (ważne przy remisach):
                  </label>
                  <select 
                    name="advancingTeam" required
                    defaultValue={currentUser === 'admin' ? selectedMatch.advancingTeam ?? '' : (predictions.find(p => p.userId === currentUser && p.matchId === selectedMatch.id)?.advancingTeam ?? '')}
                    className="w-full bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded px-3 py-2 outline-none focus:border-blue-500 dark:text-white"
                  >
                    <option value="" disabled>Wybierz kto awansuje...</option>
                    <option value={selectedMatch.team1}>{selectedMatch.team1}</option>
                    <option value={selectedMatch.team2}>{selectedMatch.team2}</option>
                  </select>
                </div>
              )}

              <button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg flex justify-center items-center gap-2 transition">
                <Save size={20} /> Zapisz {currentUser === 'admin' ? 'wynik' : 'typ'}
              </button>
            </form>

            {/* WIDOK TYPÓW INNYCH GRACZY */}
            <div className="p-6 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 max-h-60 overflow-y-auto">
              <h4 className="text-sm font-bold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
                <Users size={16} /> Typy wszystkich graczy
              </h4>
              {predictions.filter(p => p.matchId === selectedMatch.id).length > 0 ? (
                <ul className="space-y-2">
                  {predictions.filter(p => p.matchId === selectedMatch.id).map(p => {
                    const user = users.find(u => u.id === p.userId);
                    if (!user) return null;
                    return (
                      <li key={p.userId} className="flex justify-between items-center text-sm border-b border-gray-200 dark:border-gray-700 pb-2 last:border-0 last:pb-0">
                        <span className="font-medium dark:text-gray-200">{user.name}</span>
                        <div className="flex items-center gap-2">
                          <span className="bg-gray-200 dark:bg-gray-700 px-2 py-1 rounded font-bold font-mono dark:text-white">
                            {p.score1} : {p.score2}
                          </span>
                          {p.advancingTeam && (
                            <span className="text-xs text-green-600 dark:text-green-400 font-bold max-w-[100px] truncate" title={`Typowany awans: ${p.advancingTeam}`}>
                              ({p.advancingTeam})
                            </span>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="text-sm text-gray-500 italic">Nikt jeszcze nie wytypował tego meczu.</p>
              )}
            </div>

          </div>
        </div>
      )}

    </div>
  );
}