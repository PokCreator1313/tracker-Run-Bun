-- Apparitions sur le terrain (combats de dresseurs). Lecture seule.
--   battle {bid, opp, trainer, team}  un combat contre un dresseur (team : son équipe, pour reconnaître les boss)
--   appear {bid, pid, lead}           un de tes Pokémon entre sur le terrain (compté à chaque entrée)
local A, G = require("addresses"), require("gen3")

-- gBattleMons garde un moment les valeurs du combat précédent : on attend qu'elles soient stables.
local SETTLE = 90

local E = {}
E.__index = E

function E.new(mem, emit) return setmetatable({ mem = mem, emit = emit }, E) end

-- Nouveau combat, ou savestate / save rechargée.
function E:reset() self.bid, self.slot, self.double, self.opp = nil, {}, nil, nil end

function E:in_party(pid)
  for i = 0, 5 do
    local a = A.party + i * A.mon_size
    if G.pid_string(self.mem:read32(a), self.mem:read32(a + 4)) == pid then return true end
  end
  return false
end

function E:open_battle(play_time)
  local team = {}
  for i = 0, 5 do
    local m = G.read_mon(self.mem, A.enemy_party + i * A.mon_size)
    if m and m.valid then team[#team + 1] = G.species_name(self.mem, m.species) end
  end
  self.bid = string.format("%d-%d", play_time or 0, self.opp)
  self.emit({ type = "battle", bid = self.bid, opp = tostring(self.opp),
    trainer = G.trainer_name(self.mem, self.opp), team = team })
end

function E:step(play_time)
  local mem = self.mem
  if (mem:read8(A.in_battle) >> 1) & 1 ~= 1 then
    if self.double ~= nil then self:reset() end
    return
  end
  if self.double == nil then
    local flags = mem:read32(A.battle_type)
    if flags & 0x8 == 0 then return end -- combat sauvage
    self.slot, self.double, self.opp = {}, flags & 0x1 ~= 0, mem:read16(A.opponent_a)
  end
  for _, b in ipairs(self.double and { 0, 2 } or { 0 }) do
    local m = G.battle_mon(mem, b)
    local s = self.slot[b] or {}
    self.slot[b] = s
    if m.species > 0 and m.hp > 0 and m.hp <= m.max_hp then
      local pid = G.pid_string(m.personality, m.ot_id)
      if pid ~= s.seen then s.seen, s.frames = pid, 0 end
      s.frames = s.frames + 1
      if s.frames == SETTLE and pid ~= s.counted and self:in_party(pid) then
        local lead = s.counted == nil -- le premier envoyé à cet emplacement
        s.counted = pid
        if not self.bid then self:open_battle(play_time) end
        self.emit({ type = "appear", bid = self.bid, pid = pid, lead = lead })
      end
    end
  end
end

return E
