import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Button } from './components/ui/button';
import closedChest from './assets/treasure_closed.png';
import treasureChest from './assets/treasure_opened.png';
import skeletonChest from './assets/treasure_opened_skeleton.png';
import chestOpenSound from './audios/chest_open.mp3';
import evilLaughSound from './audios/chest_open_with_evil_laugh.mp3';
import keyCursor from './assets/key.png';

interface Box {
  id: number;
  isOpen: boolean;
  hasTreasure: boolean;
}

export default function App() {
  const [boxes, setBoxes] = useState<Box[]>([]);
  const [score, setScore] = useState(150);
  const [gameEnded, setGameEnded] = useState(false);

  const [user, setUser] = useState<string | null>(null);
  const [isGuest, setIsGuest] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [authUsername, setAuthUsername] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) { setCheckingAuth(false); return; }
    fetch('/api/auth/me', { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json())
      .then(data => { if (data.username) setUser(data.username); })
      .catch(() => {})
      .finally(() => setCheckingAuth(false));
  }, []);

  useEffect(() => {
    if (user || isGuest) initializeGame();
  }, [user, isGuest]);

  const initializeGame = () => {
    const treasureBoxIndex = Math.floor(Math.random() * 3);
    const newBoxes: Box[] = Array.from({ length: 3 }, (_, index) => ({
      id: index,
      isOpen: false,
      hasTreasure: index === treasureBoxIndex,
    }));
    setBoxes(newBoxes);
    setScore(150);
    setGameEnded(false);
  };

  const openBox = (boxId: number) => {
    if (gameEnded) return;

    setBoxes(prevBoxes => {
      const updatedBoxes = prevBoxes.map(box => {
        if (box.id === boxId && !box.isOpen) {
          const sound = box.hasTreasure
            ? new Audio(chestOpenSound)
            : new Audio(evilLaughSound);
          sound.play();
          const newScore = box.hasTreasure ? score + 100 : score - 50;
          setScore(newScore);
          return { ...box, isOpen: true };
        }
        return box;
      });

      const treasureFound = updatedBoxes.some(box => box.isOpen && box.hasTreasure);
      const allOpened = updatedBoxes.every(box => box.isOpen);
      if (treasureFound || allOpened) {
        setGameEnded(true);
      }

      return updatedBoxes;
    });
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError('');
    try {
      const res = await fetch(`/api/auth/${authMode}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: authUsername, password: authPassword }),
      });
      const data = await res.json();
      if (!res.ok) { setAuthError(data.error); return; }
      localStorage.setItem('token', data.token);
      setUser(data.username);
    } catch {
      setAuthError('連線失敗，請確認伺服器是否啟動（npm run server）');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleGuestPlay = () => {
    setIsGuest(true);
  };

  const handleGuestLogout = () => {
    setIsGuest(false);
    setBoxes([]);
    setScore(150);
    setGameEnded(false);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setUser(null);
    setAuthUsername('');
    setAuthPassword('');
    setAuthError('');
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-amber-50 to-amber-100 flex items-center justify-center">
        <p className="text-amber-800 text-xl">Loading...</p>
      </div>
    );
  }

  if (!user && !isGuest) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-amber-50 to-amber-100 flex flex-col items-center justify-center p-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-sm bg-amber-200/80 backdrop-blur-sm rounded-xl shadow-lg border-2 border-amber-400 p-8"
        >
          <h1 className="text-3xl text-center mb-2 text-amber-900">🏴‍☠️ Treasure Hunt</h1>
          <p className="text-center text-amber-700 mb-6 text-sm">
            {authMode === 'login' ? '登入你的帳號' : '建立新帳號'}
          </p>

          <form onSubmit={handleAuth} className="flex flex-col gap-4">
            <div>
              <label className="block text-amber-900 text-sm mb-1">帳號</label>
              <input
                type="text"
                value={authUsername}
                onChange={e => setAuthUsername(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border-2 border-amber-300 bg-amber-50 text-amber-900 focus:outline-none focus:border-amber-500"
                placeholder="輸入帳號"
                autoComplete="username"
              />
            </div>
            <div>
              <label className="block text-amber-900 text-sm mb-1">密碼</label>
              <input
                type="password"
                value={authPassword}
                onChange={e => setAuthPassword(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border-2 border-amber-300 bg-amber-50 text-amber-900 focus:outline-none focus:border-amber-500"
                placeholder="輸入密碼"
                autoComplete={authMode === 'login' ? 'current-password' : 'new-password'}
              />
            </div>

            {authError && (
              <p className="text-red-600 text-sm text-center">{authError}</p>
            )}

            <Button
              type="submit"
              disabled={authLoading}
              className="bg-amber-600 hover:bg-amber-700 text-white"
            >
              {authLoading ? '處理中...' : authMode === 'login' ? '登入' : '註冊'}
            </Button>
          </form>

          <p className="text-center text-amber-700 text-sm mt-4">
            {authMode === 'login' ? '還沒有帳號？' : '已有帳號？'}
            <button
              onClick={() => { setAuthMode(authMode === 'login' ? 'register' : 'login'); setAuthError(''); }}
              className="ml-1 text-amber-900 underline hover:text-amber-600"
            >
              {authMode === 'login' ? '註冊' : '登入'}
            </button>
          </p>

          <div className="mt-4 border-t border-amber-300 pt-4">
            <button
              onClick={handleGuestPlay}
              className="w-full py-2 rounded-lg text-amber-700 text-sm border border-amber-400 hover:bg-amber-300/50 transition-colors"
            >
              👤 以訪客身份遊玩（不儲存分數）
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 to-amber-100 flex flex-col items-center justify-center p-8">
      <div className="w-full max-w-3xl flex flex-col items-end mb-2 gap-2">
        <div className="flex items-center gap-3 bg-amber-200/80 backdrop-blur-sm px-4 py-2 rounded-lg border border-amber-400">
          {isGuest ? (
            <>
              <span className="text-amber-900 text-sm">👤 訪客</span>
              <button
                onClick={handleGuestLogout}
                className="text-amber-700 text-sm underline hover:text-amber-900"
              >
                登入 / 註冊
              </button>
            </>
          ) : (
            <>
              <span className="text-amber-900 text-sm">👤 {user}</span>
              <button
                onClick={handleLogout}
                className="text-amber-700 text-sm underline hover:text-amber-900"
              >
                登出
              </button>
            </>
          )}
        </div>
        {isGuest && (
          <p className="text-xs text-amber-600 bg-amber-100/80 px-3 py-1 rounded-lg border border-amber-300">
            訪客模式 — 分數不會儲存。
            <button onClick={handleGuestLogout} className="ml-1 underline hover:text-amber-800">
              登入或註冊
            </button>
            以保存進度
          </p>
        )}
      </div>

      <div className="text-center mb-8">
        <h1 className="text-4xl mb-4 text-amber-900">🏴‍☠️ Treasure Hunt Game 🏴‍☠️</h1>
        <p className="text-amber-800 mb-4">
          Click on the treasure chests to discover what's inside!
        </p>
        <p className="text-amber-700 text-sm">
          💰 Treasure: +$100 | 💀 Skeleton: -$50
        </p>
      </div>

      <div className="mb-8">
        <div className="text-2xl text-center p-4 bg-amber-200/80 backdrop-blur-sm rounded-lg shadow-lg border-2 border-amber-400 flex items-center justify-center gap-4">
          <div>
            <span className="text-amber-900">Current Score: </span>
            <span className={`${score >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              ${score}
            </span>
          </div>
          {gameEnded && (
            <motion.span
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4 }}
              className={`text-xl font-bold px-3 py-1 rounded-lg ${
                score > 0
                  ? 'bg-green-100 text-green-700 border border-green-300'
                  : score === 0
                  ? 'bg-yellow-100 text-yellow-700 border border-yellow-300'
                  : 'bg-red-100 text-red-700 border border-red-300'
              }`}
            >
              {score > 0 ? '🏆 Win!' : score === 0 ? '🤝 Tie!' : '💀 Loss!'}
            </motion.span>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
        {boxes.map((box) => (
          <motion.div
            key={box.id}
            className="flex flex-col items-center"
            style={!box.isOpen ? { cursor: `url(${keyCursor}) 16 16, pointer` } : { cursor: 'default' }}
            whileHover={{ scale: box.isOpen ? 1 : 1.05 }}
            whileTap={{ scale: box.isOpen ? 1 : 0.95 }}
            onClick={() => openBox(box.id)}
          >
            <motion.div
              initial={{ rotateY: 0 }}
              animate={{
                rotateY: box.isOpen ? 180 : 0,
                scale: box.isOpen ? 1.1 : 1
              }}
              transition={{
                duration: 0.6,
                ease: "easeInOut"
              }}
              className="relative"
            >
              <img
                src={box.isOpen
                  ? (box.hasTreasure ? treasureChest : skeletonChest)
                  : closedChest
                }
                alt={box.isOpen
                  ? (box.hasTreasure ? "Treasure!" : "Skeleton!")
                  : "Treasure Chest"
                }
                className="w-48 h-48 object-contain drop-shadow-lg"
              />

              {box.isOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3, duration: 0.5 }}
                  className="absolute -top-8 left-1/2 transform -translate-x-1/2"
                >
                  {box.hasTreasure ? (
                    <div className="text-2xl animate-bounce">✨💰✨</div>
                  ) : (
                    <div className="text-2xl animate-pulse">💀👻💀</div>
                  )}
                </motion.div>
              )}
            </motion.div>

            <div className="mt-4 text-center">
              {box.isOpen ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.4, duration: 0.3 }}
                  className={`text-lg p-2 rounded-lg ${
                    box.hasTreasure
                      ? 'bg-green-100 text-green-800 border border-green-300'
                      : 'bg-red-100 text-red-800 border border-red-300'
                  }`}
                >
                  {box.hasTreasure ? '+$100' : '-$50'}
                </motion.div>
              ) : (
                <div className="text-amber-700 p-2">
                  Click to open!
                </div>
              )}
            </div>
          </motion.div>
        ))}
      </div>

      {gameEnded && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center"
        >
          <div className="mb-4 p-6 bg-amber-200/80 backdrop-blur-sm rounded-xl shadow-lg border-2 border-amber-400">
            <h2 className="text-2xl mb-2 text-amber-900">Game Over!</h2>
            <p className="text-lg text-amber-800">
              Final Score: <span className={`${score >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                ${score}
              </span>
            </p>
            <p className="text-sm text-amber-600 mt-2">
              {boxes.some(box => box.isOpen && box.hasTreasure)
                ? 'Treasure found! Well done, treasure hunter! 🎉'
                : 'No treasure found this time! Better luck next time! 💀'}
            </p>
          </div>

          <Button
            onClick={initializeGame}
            className="text-lg px-8 py-4 bg-amber-600 hover:bg-amber-700 text-white"
          >
            Play Again
          </Button>
        </motion.div>
      )}
    </div>
  );
}
