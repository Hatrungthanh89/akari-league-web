import React, { useState } from 'react';
import { Player, Match } from '../types';
import { TEAMS } from '../data';
import { UserPlus, Shield, Zap, RefreshCw, Sparkles, SlidersHorizontal, Trash2, Edit2, User, Trophy, EyeOff } from 'lucide-react';

interface PlayersViewProps {
  players: Player[];
  matches: Match[];
  onAddPlayer: (player: Omit<Player, 'id' | 'goals' | 'yellowCards' | 'redCards'>) => void;
  onUpdatePlayer: (id: string, updates: Partial<Player>) => void;
  onDeletePlayer: (id: string) => void;
}

export default function PlayersView({ players, matches, onAddPlayer, onUpdatePlayer, onDeletePlayer }: PlayersViewProps) {
  const [teamFilter, setTeamFilter] = useState<'all' | string>('all');
  const [positionFilter, setPositionFilter] = useState<'all' | string>('all');
  const [viewMode, setViewMode] = useState<'card' | 'lineup'>('card');

  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  const [addName, setAddName] = useState('');
  const [addNumber, setAddNumber] = useState<number | ''>('');
  const [addTeam, setAddTeam] = useState('Warrious FC');
  const [addPosition, setAddPosition] = useState('Tiền vệ');
  const [addIsCaptain, setAddIsCaptain] = useState(false);
  const [addImageBase64, setAddImageBase64] = useState('');
  const [addCardTier, setAddCardTier] = useState<'base' | 'star' | 'legend'>('base');

  const [editId, setEditId] = useState('');
  const [editName, setEditName] = useState('');
  const [editNumber, setEditNumber] = useState<number | ''>('');
  const [editTeam, setEditTeam] = useState('Warrious FC');
  const [editPosition, setEditPosition] = useState('Tiền vệ');
  const [editIsCaptain, setEditIsCaptain] = useState(false);
  const [editImageBase64, setEditImageBase64] = useState('');
  const [editCardTier, setEditCardTier] = useState<'base' | 'star' | 'legend'>('base');

  const playerStatsMap: { [playerId: string]: { goals: number, yellow: number, red: number } } = {};
  matches.forEach(m => {
    m.events.forEach(ev => {
      if (!playerStatsMap[ev.playerId]) {
        playerStatsMap[ev.playerId] = { goals: 0, yellow: 0, red: 0 };
      }
      if (ev.type === 'goal') playerStatsMap[ev.playerId].goals++;
      if (ev.type === 'yellow') playerStatsMap[ev.playerId].yellow++;
      if (ev.type === 'red') playerStatsMap[ev.playerId].red++;
    });
  });

  const playersWithStats = players.map(p => ({
    ...p,
    calculatedGoals: playerStatsMap[p.id]?.goals || 0,
    calculatedYellowCards: playerStatsMap[p.id]?.yellow || 0,
    calculatedRedCards: playerStatsMap[p.id]?.red || 0,
  }));

  const sortedPlayers = [...playersWithStats].sort((a, b) => {
    const teamOrder: { [key: string]: number } = { 'Warrious FC': 0, 'Phantoms FC': 1, 'SodaPop FC': 2 };
    const aOrder = teamOrder[a.team] !== undefined ? teamOrder[a.team] : 99;
    const bOrder = teamOrder[b.team] !== undefined ? teamOrder[b.team] : 99;
    if (aOrder !== bOrder) return aOrder - bOrder;
    return (a.number || 99) - (b.number || 99);
  });

  const filteredPlayers = sortedPlayers.filter((p) => {
    const matchesTeam = teamFilter === 'all' || p.team === teamFilter;
    const matchesPos = positionFilter === 'all' || p.position === positionFilter;
    return matchesTeam && matchesPos;
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, isEdit: boolean) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        if (isEdit) setEditImageBase64(reader.result);
        else setAddImageBase64(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addName.trim()) return;
    onAddPlayer({
      name: addName.trim(),
      number: addNumber === '' ? null : Number(addNumber),
      team: addTeam,
      position: addPosition,
      isCaptain: addIsCaptain,
      image: addImageBase64,
      cardTier: addCardTier,
    });
    setAddName(''); setAddNumber(''); setAddTeam('Warrious FC'); setAddPosition('Tiền vệ');
    setAddIsCaptain(false); setAddImageBase64(''); setAddCardTier('base');
    setShowAddModal(false);
  };

  const handleEditClick = (p: Player) => {
    setEditId(p.id); setEditName(p.name); setEditNumber(p.number || '');
    setEditTeam(p.team); setEditPosition(p.position || 'Tiền vệ'); setEditIsCaptain(!!p.isCaptain);
    setEditImageBase64(p.image || ''); setEditCardTier(p.cardTier || 'base');
    setShowEditModal(true);
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editName.trim()) return;
    onUpdatePlayer(editId, {
      name: editName.trim(),
      number: editNumber === '' ? null : Number(editNumber),
      team: editTeam,
      position: editPosition,
      isCaptain: editIsCaptain,
      image: editImageBase64,
      cardTier: editCardTier,
    });
    setShowEditModal(false);
  };

  const handleDeleteClick = (id: string, name: string) => {
    if (confirm(`Bạn có chắc muốn xóa cầu thủ "${name}"?`)) onDeletePlayer(id);
  };

  const getLineupPosition = (pos: string, idx: number, total: number) => {
    const left = total === 1 ? 50 : 20 + (60 / (total - 1)) * idx;
    switch(pos) {
      case 'Thủ môn': return { top: '85%', left: '50%' };
      case 'Hậu vệ': return { top: '65%', left: `${left}%` };
      case 'Tiền vệ': return { top: '40%', left: `${left}%` };
      case 'Tiền đạo': return { top: '15%', left: `${left}%` };
      default: return { top: '50%', left: `${left}%` };
    }
  };

  const grouped = {
    'Thủ môn': filteredPlayers.filter(p => p.position === 'Thủ môn'),
    'Hậu vệ': filteredPlayers.filter(p => p.position === 'Hậu vệ'),
    'Tiền vệ': filteredPlayers.filter(p => p.position === 'Tiền vệ'),
    'Tiền đạo': filteredPlayers.filter(p => p.position === 'Tiền đạo'),
  };

  return (
    <div className="space-y-8 animate-fade-in-up">
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-extrabold text-white tracking-tight font-display uppercase text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-indigo-500">
            Danh Sách Cầu Thủ
          </h2>
          <p className="text-slate-400 mt-1">Đội hình & Chỉ số phong độ chuyên nghiệp</p>
        </div>
        <button onClick={() => setShowAddModal(true)} className="btn-primary flex items-center gap-2 max-w-fit">
          <UserPlus className="w-5 h-5" />
          <span>Thêm Cầu Thủ</span>
        </button>
      </div>

      <div className="glass-panel p-3 sm:p-4 flex flex-wrap gap-3 sm:gap-4 items-center justify-between">
        <div className="flex flex-wrap gap-3 sm:gap-4 items-center w-full sm:w-auto">
          <div className="flex items-center gap-2 text-slate-400 text-sm font-medium">
            <SlidersHorizontal className="w-4 h-4" />
            <span>Lọc:</span>
          </div>
          <select value={teamFilter} onChange={(e) => setTeamFilter(e.target.value)} className="input-glass py-1.5 px-3 min-w-[120px] sm:min-w-[150px] flex-1 sm:flex-initial">
            <option value="all">Tất cả đội</option>
            {TEAMS.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
          <select value={positionFilter} onChange={(e) => setPositionFilter(e.target.value)} className="input-glass py-1.5 px-3 min-w-[120px] sm:min-w-[150px] flex-1 sm:flex-initial">
            <option value="all">Tất cả vị trí</option>
            <option value="Thủ môn">Thủ môn</option>
            <option value="Hậu vệ">Hậu vệ</option>
            <option value="Tiền vệ">Tiền vệ</option>
            <option value="Tiền đạo">Tiền đạo</option>
          </select>
          <div className="flex bg-slate-900/60 p-1 rounded-xl border border-slate-700/50 w-full sm:w-auto justify-center mt-1 sm:mt-0">
            <button onClick={() => setViewMode('card')} className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${viewMode === 'card' ? 'bg-indigo-500/20 text-cyan-400 shadow-sm border border-cyan-500/30' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'}`}>
              FUT Cards
            </button>
            <button onClick={() => setViewMode('lineup')} className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${viewMode === 'lineup' ? 'bg-indigo-500/20 text-cyan-400 shadow-sm border border-cyan-500/30' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'}`}>
              Đội Hình 3D
            </button>
          </div>
        </div>
      </div>

      {filteredPlayers.length === 0 ? (
        <div className="glass-panel py-16 flex flex-col items-center justify-center text-center text-slate-500">
          <EyeOff className="w-12 h-12 text-slate-600 mb-3" />
          <p className="text-base font-semibold">Không tìm thấy cầu thủ</p>
        </div>
      ) : viewMode === 'card' ? (
        <div className="flex flex-wrap justify-center gap-8 py-8">
          {filteredPlayers.map((p) => {
            const tierClass = p.cardTier === 'legend' ? 'fut-card-legend' : p.cardTier === 'star' ? 'fut-card-star' : 'fut-card-base';
            return (
              <div key={p.id} className={`fut-card ${tierClass} group relative`}>
                <div className="absolute top-2 right-2 flex gap-1 z-20 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                  <button onClick={() => handleEditClick(p)} className="p-1.5 bg-black/50 rounded text-amber-400 hover:bg-black"><Edit2 className="w-4 h-4"/></button>
                  <button onClick={() => handleDeleteClick(p.id, p.name)} className="p-1.5 bg-black/50 rounded text-red-400 hover:bg-black"><Trash2 className="w-4 h-4"/></button>
                </div>
                <div className="flex justify-between items-start text-sm">
                  <div className="flex flex-col items-center">
                    <span className="text-2xl font-black">{p.number || '-'}</span>
                    <span className="text-[11px] tracking-wider">{p.position}</span>
                  </div>
                  <div className="text-right flex flex-col items-end">
                    <span className="text-[11px] uppercase tracking-widest">{p.team}</span>
                    {p.isCaptain && <div className="text-[9px] bg-amber-500 text-black px-1 mt-1 font-bold rounded">CAPTAIN</div>}
                  </div>
                </div>
                <div className="flex-1 flex items-center justify-center my-1 z-10">
                  {p.image ? (
                    <div className="w-28 h-28 rounded-lg overflow-hidden border border-white/20 shadow-lg">
                      <img src={p.image} className="w-full h-full object-cover" alt="" />
                    </div>
                  ) : (
                    <User className="w-16 h-16 opacity-50" />
                  )}
                </div>
                <div className="text-center z-10 mt-auto">
                  <h3 className="font-black text-base uppercase tracking-wider mb-1.5 border-b border-current pb-1">{p.name}</h3>
                  <div className="grid grid-cols-3 gap-1 text-sm font-bold mt-1">
                    <div className="flex flex-col items-center">
                      <span title="Bàn thắng">⚽</span>
                      <span className="text-lg text-white">{p.calculatedGoals}</span>
                    </div>
                    <div className="flex flex-col items-center">
                      <span title="Thẻ vàng">🟨</span>
                      <span className="text-lg text-amber-400">{p.calculatedYellowCards}</span>
                    </div>
                    <div className="flex flex-col items-center">
                      <span title="Thẻ đỏ">🟥</span>
                      <span className="text-lg text-red-500">{p.calculatedRedCards}</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="pitch-container mt-8 mb-16">
          <div className="pitch">
            <div className="pitch-lines"></div>
            <div className="pitch-center-circle"></div>
            <div className="pitch-center-line"></div>
            {['Thủ môn', 'Hậu vệ', 'Tiền vệ', 'Tiền đạo'].map(pos => {
              const posPlayers = grouped[pos as keyof typeof grouped];
              return posPlayers.map((p, idx) => {
                const coords = getLineupPosition(pos, idx, posPlayers.length);
                return (
                  <div key={p.id} className="player-marker group cursor-pointer" style={{ top: coords.top, left: coords.left }}>
                    <div className="relative">
                      {p.image ? (
                        <div className={`w-14 h-14 rounded-full overflow-hidden border-3 shadow-xl shadow-black/50 ${p.cardTier==='legend'?'border-amber-400': p.cardTier==='star'?'border-purple-500' : 'border-cyan-400/60'}`}>
                          <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                        </div>
                      ) : (
                        <div className={`w-14 h-14 rounded-full flex items-center justify-center font-bold text-lg shadow-xl border-3 ${p.cardTier==='legend'?'bg-amber-400 border-white text-black': p.cardTier==='star'?'bg-purple-600 border-cyan-400 text-white' : 'bg-slate-800 border-slate-400 text-white'}`}>
                          {p.number || p.name.charAt(0)}
                        </div>
                      )}
                      <div className={`absolute -top-1 -right-1 w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-black shadow-lg ${p.cardTier==='legend'?'bg-amber-400 text-black border border-white': p.cardTier==='star'?'bg-purple-500 text-white border border-cyan-300' : 'bg-slate-700 text-white border border-slate-500'}`}>
                        {p.number || '-'}
                      </div>
                    </div>
                    <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap bg-black/80 px-2 py-0.5 rounded text-[10px] font-bold text-white border border-white/10">
                      {p.name}
                    </div>
                    {/* Hover Card */}
                    <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity z-50 w-48">
                      <div className="glass-panel p-3 text-center">
                        <div className="font-display font-bold text-cyan-400">{p.name}</div>
                        <div className="text-xs text-slate-300">{p.team} - {p.position}</div>
                        <div className="grid grid-cols-3 gap-1 mt-2 text-xs border-t border-white/10 pt-2">
                           <div>⚽ {p.calculatedGoals}</div>
                           <div>🟨 {p.calculatedYellowCards}</div>
                           <div>🟥 {p.calculatedRedCards}</div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              });
            })}
          </div>
        </div>
      )}

      {(showAddModal || showEditModal) && (() => {
        const isEdit = showEditModal;
        const handleSubmit = isEdit ? handleEditSubmit : handleAddSubmit;
        const title = isEdit ? 'Sửa Cầu Thủ' : 'Thêm Cầu Thủ Mới';
        
        const name = isEdit ? editName : addName;
        const setName = isEdit ? setEditName : setAddName;
        const number = isEdit ? editNumber : addNumber;
        const setNumber = isEdit ? setEditNumber : setAddNumber;
        const team = isEdit ? editTeam : addTeam;
        const setTeam = isEdit ? setEditTeam : setAddTeam;
        const position = isEdit ? editPosition : addPosition;
        const setPosition = isEdit ? setEditPosition : setAddPosition;
        const isCap = isEdit ? editIsCaptain : addIsCaptain;
        const setIsCap = isEdit ? setEditIsCaptain : setAddIsCaptain;
        const tier = isEdit ? editCardTier : addCardTier;
        const setTier = isEdit ? setEditCardTier : setAddCardTier;
        const image = isEdit ? editImageBase64 : addImageBase64;
        const close = () => isEdit ? setShowEditModal(false) : setShowAddModal(false);

        return (
          <div className="fixed inset-0 modal-overlay z-50 flex items-center justify-center p-4">
            <div className="modal-content w-full max-w-md p-4 sm:p-6 relative max-h-[90vh] overflow-y-auto">
              <h3 className="text-xl sm:text-2xl font-bold text-white mb-4 sm:mb-6 font-display uppercase tracking-wider">{title}</h3>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  <div>
                    <label className="block text-xs uppercase text-slate-400 font-bold mb-1">Tên</label>
                    <input type="text" required value={name} onChange={e => setName(e.target.value)} className="input-glass w-full py-2 px-3"/>
                  </div>
                  <div>
                    <label className="block text-xs uppercase text-slate-400 font-bold mb-1">Số áo</label>
                    <input type="number" value={number} onChange={e => setNumber(e.target.value ? Number(e.target.value) : '')} className="input-glass w-full py-2 px-3"/>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  <div>
                    <label className="block text-xs uppercase text-slate-400 font-bold mb-1">Đội bóng</label>
                    <select value={team} onChange={e => setTeam(e.target.value)} className="input-glass w-full py-2 px-3">
                      {TEAMS.map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs uppercase text-slate-400 font-bold mb-1">Vị trí</label>
                    <select value={position} onChange={e => setPosition(e.target.value)} className="input-glass w-full py-2 px-3">
                      <option value="Thủ môn">Thủ môn</option>
                      <option value="Hậu vệ">Hậu vệ</option>
                      <option value="Tiền vệ">Tiền vệ</option>
                      <option value="Tiền đạo">Tiền đạo</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs uppercase text-slate-400 font-bold mb-1">Cấp độ Thẻ (FUT Tier)</label>
                  <select value={tier} onChange={e => setTier(e.target.value as any)} className="input-glass w-full py-2 px-3">
                    <option value="base">Thường (Base)</option>
                    <option value="star">Ngôi sao (Star)</option>
                    <option value="legend">Huyền thoại (Legend)</option>
                  </select>
                </div>
                <div className="flex items-center gap-2 mt-4">
                  <input type="checkbox" id="isCap" checked={isCap} onChange={e => setIsCap(e.target.checked)} className="w-4 h-4"/>
                  <label htmlFor="isCap" className="text-sm font-medium text-slate-300">Là Đội Trưởng (C)</label>
                </div>
                <div>
                  <label className="block text-xs uppercase text-slate-400 font-bold mb-1">Ảnh đại diện</label>
                  <input type="file" accept="image/*" onChange={e => handleFileChange(e, isEdit)} className="text-sm text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-500/20 file:text-cyan-400 hover:file:bg-indigo-500/30"/>
                  {image && <img src={image} className="w-16 h-16 rounded mt-2 object-cover border border-slate-700"/>}
                </div>
                <div className="flex justify-end gap-3 mt-8 pt-4 border-t border-white/10">
                  <button type="button" onClick={close} className="btn-secondary">Hủy</button>
                  <button type="submit" className="btn-primary">Lưu Thay Đổi</button>
                </div>
              </form>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
