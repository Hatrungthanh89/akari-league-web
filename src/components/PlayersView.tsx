import React, { useState } from 'react';
import { Player, Match, PlayerGroupId } from '../types';
import { TEAMS, PLAYER_GROUPS, getPlayerGroupInfo, normalizePlayerGroup } from '../data';
import { UserPlus, Shield, Zap, RefreshCw, Sparkles, SlidersHorizontal, Trash2, Edit2, User, Trophy, EyeOff, Crown } from 'lucide-react';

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
  const [groupFilter, setGroupFilter] = useState<'all' | PlayerGroupId>('all');
  const [viewMode, setViewMode] = useState<'card' | 'lineup'>('card');
  const [selectedPitchPlayerId, setSelectedPitchPlayerId] = useState<string | null>(null);

  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  const [addName, setAddName] = useState('');
  const [addNumber, setAddNumber] = useState<number | ''>('');
  const [addTeam, setAddTeam] = useState('Warrious FC');
  const [addPosition, setAddPosition] = useState('Tiền vệ');
  const [addIsCaptain, setAddIsCaptain] = useState(false);
  const [addImageBase64, setAddImageBase64] = useState('');
  const [addCardTier, setAddCardTier] = useState<PlayerGroupId>('group1');

  const [editId, setEditId] = useState('');
  const [editName, setEditName] = useState('');
  const [editNumber, setEditNumber] = useState<number | ''>('');
  const [editTeam, setEditTeam] = useState('Warrious FC');
  const [editPosition, setEditPosition] = useState('Tiền vệ');
  const [editIsCaptain, setEditIsCaptain] = useState(false);
  const [editImageBase64, setEditImageBase64] = useState('');
  const [editCardTier, setEditCardTier] = useState<PlayerGroupId>('group1');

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
    const matchesGroup = groupFilter === 'all' || normalizePlayerGroup(p.cardTier) === groupFilter;
    return matchesTeam && matchesPos && matchesGroup;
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
    setAddIsCaptain(false); setAddImageBase64(''); setAddCardTier('group1');
    setShowAddModal(false);
  };

  const handleEditClick = (p: Player) => {
    setEditId(p.id); setEditName(p.name); setEditNumber(p.number || '');
    setEditTeam(p.team); setEditPosition(p.position || 'Tiền vệ'); setEditIsCaptain(!!p.isCaptain);
    setEditImageBase64(p.image || ''); setEditCardTier(normalizePlayerGroup(p.cardTier));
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
        <div className="flex flex-wrap gap-2.5 sm:gap-3 items-center w-full lg:w-auto">
          <div className="flex items-center gap-2 text-slate-400 text-sm font-medium w-full sm:w-auto">
            <SlidersHorizontal className="w-4 h-4 text-cyan-400" />
            <span>Lọc:</span>
          </div>
          <select value={teamFilter} onChange={(e) => setTeamFilter(e.target.value)} className="input-glass py-1.5 px-3 min-w-[130px] sm:min-w-[150px] flex-1 sm:flex-initial">
            <option value="all">Tất cả đội</option>
            {TEAMS.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
          <select value={positionFilter} onChange={(e) => setPositionFilter(e.target.value)} className="input-glass py-1.5 px-3 min-w-[130px] sm:min-w-[150px] flex-1 sm:flex-initial">
            <option value="all">Tất cả vị trí</option>
            <option value="Thủ môn">Thủ môn</option>
            <option value="Hậu vệ">Hậu vệ</option>
            <option value="Tiền vệ">Tiền vệ</option>
            <option value="Tiền đạo">Tiền đạo</option>
          </select>
          <select value={groupFilter} onChange={(e) => setGroupFilter(e.target.value as any)} className="input-glass py-1.5 px-3 min-w-[150px] sm:min-w-[180px] flex-1 sm:flex-initial">
            <option value="all">Tất cả 6 nhóm</option>
            {PLAYER_GROUPS.map((g) => <option key={g.id} value={g.id}>{g.label}</option>)}
          </select>
        </div>
        <div className="flex bg-slate-900/70 p-1 rounded-xl border border-slate-700/60 w-full lg:w-auto justify-center">
          <button onClick={() => setViewMode('card')} className={`flex-1 sm:flex-initial px-4 py-1.5 rounded-lg text-sm font-semibold transition-all ${viewMode === 'card' ? 'bg-indigo-500/25 text-cyan-400 shadow-sm border border-cyan-500/40' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'}`}>
            Thẻ 2D (FUT)
          </button>
          <button onClick={() => setViewMode('lineup')} className={`flex-1 sm:flex-initial px-4 py-1.5 rounded-lg text-sm font-semibold transition-all ${viewMode === 'lineup' ? 'bg-indigo-500/25 text-cyan-400 shadow-sm border border-cyan-500/40' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'}`}>
            Đội Hình 3D
          </button>
        </div>
      </div>

      {filteredPlayers.length === 0 ? (
        <div className="glass-panel py-16 flex flex-col items-center justify-center text-center text-slate-500">
          <EyeOff className="w-12 h-12 text-slate-600 mb-3" />
          <p className="text-base font-semibold">Không tìm thấy cầu thủ</p>
        </div>
      ) : viewMode === 'card' ? (
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap sm:justify-center gap-3 sm:gap-7 py-4 sm:py-8 justify-items-center">
          {filteredPlayers.map((p) => {
            const groupInfo = getPlayerGroupInfo(p.cardTier);
            return (
              <div key={p.id} className={`fut-card ${groupInfo.cardClass} group relative`}>
                <div className="absolute top-1.5 right-1.5 sm:top-2.5 sm:right-2.5 flex gap-1 z-20 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                  <button onClick={() => handleEditClick(p)} title="Sửa cầu thủ" className="p-1 sm:p-1.5 bg-black/70 backdrop-blur-sm rounded-lg text-amber-400 hover:bg-black border border-white/10"><Edit2 className="w-3.5 h-3.5 sm:w-4 sm:h-4"/></button>
                  <button onClick={() => handleDeleteClick(p.id, p.name)} title="Xóa cầu thủ" className="p-1 sm:p-1.5 bg-black/70 backdrop-blur-sm rounded-lg text-red-400 hover:bg-black border border-white/10"><Trash2 className="w-3.5 h-3.5 sm:w-4 sm:h-4"/></button>
                </div>

                {/* Top Header: Number + Pos & Team + Captain */}
                <div className="flex justify-between items-start z-10">
                  <div className="flex flex-col items-center leading-none">
                    <span className="text-xl sm:text-3xl font-black font-display tracking-tight drop-shadow">{p.number || '-'}</span>
                    <span className="text-[9px] sm:text-[11px] font-bold uppercase tracking-wider opacity-85 mt-0.5">{p.position}</span>
                  </div>
                  <div className="text-right flex flex-col items-end pr-12 sm:pr-0">
                    <span className="text-[9px] sm:text-[11px] font-bold uppercase tracking-widest opacity-90 truncate max-w-[85px] sm:max-w-none">{p.team}</span>
                    {p.isCaptain && (
                      <div className="inline-flex items-center gap-0.5 text-[8px] sm:text-[10px] bg-amber-400 text-slate-950 px-1.5 py-0.5 mt-1 font-black rounded shadow">
                        <Crown className="w-2.5 h-2.5" />
                        <span>CAP</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Center Avatar */}
                <div className="flex-1 flex items-center justify-center my-1 z-10">
                  {p.image ? (
                    <div
                      className={`w-20 h-20 sm:w-28 sm:h-28 rounded-2xl overflow-hidden border-2 ${groupInfo.ringClass} shadow-xl`}
                      style={{ boxShadow: `0 0 22px ${groupInfo.glowColor}` }}
                    >
                      <img src={p.image} className="w-full h-full object-cover" alt={p.name} />
                    </div>
                  ) : (
                    <div className={`w-16 h-16 sm:w-24 sm:h-24 rounded-full border-2 ${groupInfo.ringClass} bg-black/30 flex items-center justify-center`}>
                      <User className="w-9 h-9 sm:w-14 sm:h-14 opacity-60" />
                    </div>
                  )}
                </div>

                {/* Bottom Name, Seed Group Pill & Stats */}
                <div className="text-center z-10 mt-auto">
                  <h3 className="font-black text-xs sm:text-base font-display uppercase tracking-wider truncate drop-shadow-sm">{p.name}</h3>
                  <div className={`inline-block text-[8px] sm:text-[10px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-full border mt-1 mb-1.5 sm:mb-2 truncate max-w-full ${groupInfo.badgeClass}`}>
                    {groupInfo.badgeText}
                  </div>
                  <div className="grid grid-cols-3 gap-1 bg-black/45 backdrop-blur-sm rounded-xl py-1 sm:py-1.5 px-1 border border-white/10 text-xs sm:text-sm font-bold">
                    <div className="flex flex-col items-center leading-tight">
                      <span className="text-[10px] sm:text-xs" title="Bàn thắng">⚽</span>
                      <span className="text-sm sm:text-base text-white">{p.calculatedGoals}</span>
                    </div>
                    <div className="flex flex-col items-center leading-tight border-x border-white/10">
                      <span className="text-[10px] sm:text-xs" title="Thẻ vàng">🟨</span>
                      <span className="text-sm sm:text-base text-amber-400">{p.calculatedYellowCards}</span>
                    </div>
                    <div className="flex flex-col items-center leading-tight">
                      <span className="text-[10px] sm:text-xs" title="Thẻ đỏ">🟥</span>
                      <span className="text-sm sm:text-base text-red-500">{p.calculatedRedCards}</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="space-y-4 mt-4 sm:mt-8 mb-12">
          {/* Legend for 6 groups */}
          <div className="flex flex-wrap justify-center gap-1.5 sm:gap-2 px-2">
            {PLAYER_GROUPS.map(g => (
              <span key={g.id} className={`text-[10px] sm:text-xs font-bold px-2.5 py-1 rounded-full border ${g.badgeClass}`}>
                {g.label}
              </span>
            ))}
          </div>

          <div className="pitch-container" onClick={() => setSelectedPitchPlayerId(null)}>
            <div className="pitch">
              <div className="pitch-lines"></div>
              <div className="pitch-box-top"></div>
              <div className="pitch-box-bottom"></div>
              <div className="pitch-center-circle"></div>
              <div className="pitch-center-line"></div>
              {['Thủ môn', 'Hậu vệ', 'Tiền vệ', 'Tiền đạo'].map(pos => {
                const posPlayers = grouped[pos as keyof typeof grouped];
                return posPlayers.map((p, idx) => {
                  const coords = getLineupPosition(pos, idx, posPlayers.length);
                  const groupInfo = getPlayerGroupInfo(p.cardTier);
                  const isSelected = selectedPitchPlayerId === p.id;
                  return (
                    <div
                      key={p.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedPitchPlayerId(isSelected ? null : p.id);
                      }}
                      className={`player-marker group cursor-pointer ${isSelected ? 'is-selected' : ''}`}
                      style={{ top: coords.top, left: coords.left }}
                    >
                      <div className="relative">
                        {p.image ? (
                          <div
                            className={`w-10 h-10 sm:w-14 sm:h-14 rounded-full overflow-hidden border-2 sm:border-[3px] shadow-xl ${groupInfo.ringClass}`}
                            style={{ boxShadow: `0 0 18px ${groupInfo.glowColor}` }}
                          >
                            <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
                          </div>
                        ) : (
                          <div
                            className={`w-10 h-10 sm:w-14 sm:h-14 rounded-full flex items-center justify-center font-bold text-sm sm:text-lg shadow-xl border-2 sm:border-[3px] bg-slate-900 text-white ${groupInfo.ringClass}`}
                            style={{ boxShadow: `0 0 18px ${groupInfo.glowColor}` }}
                          >
                            {p.number || p.name.charAt(0)}
                          </div>
                        )}
                        <div className={`absolute -top-1 -right-1 w-5 h-5 sm:w-6 sm:h-6 rounded-full flex items-center justify-center text-[9px] sm:text-[10px] font-black shadow-lg border ${groupInfo.dotClass}`}>
                          {p.number || '-'}
                        </div>
                        {p.isCaptain && (
                          <div className="absolute -top-1 -left-1 w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center text-[8px] sm:text-[9px] font-black border border-white shadow">
                            C
                          </div>
                        )}
                      </div>
                      <div className="absolute -bottom-5 sm:-bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap bg-black/85 px-1.5 sm:px-2 py-0.5 rounded text-[9px] sm:text-[10px] font-bold text-white border border-white/15 shadow">
                        {p.name}
                      </div>
                      {/* Hover / Tap Detail Card */}
                      <div className={`absolute bottom-full mb-2 left-1/2 -translate-x-1/2 transition-opacity z-50 w-44 sm:w-52 ${isSelected ? 'opacity-100 pointer-events-auto' : 'opacity-0 group-hover:opacity-100 pointer-events-none'}`}>
                        <div className="glass-panel p-2.5 sm:p-3 text-center border border-white/15 bg-slate-950/95">
                          <div className="font-display font-bold text-sm sm:text-base text-white">{p.name}</div>
                          <div className={`inline-block text-[9px] font-bold uppercase px-2 py-0.5 rounded-full border mt-0.5 ${groupInfo.badgeClass}`}>
                            {groupInfo.label}
                          </div>
                          <div className="text-[11px] text-slate-300 mt-1">{p.team} • {p.position}</div>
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
          <p className="text-center text-[11px] text-slate-500 sm:hidden">
            Chạm vào cầu thủ trên sân để xem chi tiết nhóm hạt giống &amp; chỉ số
          </p>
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
                  <label className="block text-xs uppercase text-slate-400 font-bold mb-1">Nhóm Hạt Giống</label>
                  <select value={tier} onChange={e => setTier(e.target.value as PlayerGroupId)} className="input-glass w-full py-2 px-3">
                    {PLAYER_GROUPS.map(g => (
                      <option key={g.id} value={g.id}>{g.label}</option>
                    ))}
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
