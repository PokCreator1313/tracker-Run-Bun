-- Tracker Pokémon Null 1.2.6 : charger dans mGBA (Tools > Scripting > File > Load script).
-- Lecture seule : rien n'est écrit dans la mémoire du jeu. Écrit app/live-null.js, que app/null.html relit.
-- Adresses : carte mémoire publiée par Baat01 (github.com/Baat01/Null-AI-files).
local DIR = debug.getinfo(1, "S").source:match("^@(.*[/\\])") or "./"
local N = dofile(DIR .. "null_noms.lua")
local OUT = DIR .. "../app/live-null.js"

local PARTY, ENEMY, MON, BOX_MON = 0x02005370, 0x020055E0, 104, 84
local IN_BATTLE, BATTLE_TYPE, OPPONENT = 0x03002350 + 0x439, 0x02004CB4, 0x0201962E
local BATTLE_MONS, BATTLE_SIZE, ATTACKER, OUTCOME = 0x02004D58, 0x60, 0x02004F00, 0x02005110
local SB2_PTR, STORAGE_PTR = 0x03005E50, 0x03005E54
local SPECIES_NAMES, TRAINERS, MAP_NAMES = 0x083CB3A8, 0x083C2CF8 + 19, 0x088B46BC
local SPECIES_DATA, EXP_TABLE = 0x083E4BF0, 0x083E3F50
local LEADERS = { [265] = true, [266] = true, [267] = true, [268] = true, [269] = true, [270] = true, [794] = true, [804] = true }

-- ---------- texte et JSON ----------
local PUNCT = { [0] = " ", [0xAB] = "!", [0xAC] = "?", [0xAD] = ".", [0xAE] = "-", [0xB4] = "'", [0xB8] = ",", [0xBA] = "/", [0x1B] = "é", [0xB5] = "♂", [0xB6] = "♀", [0xF0] = ":" }
local function text(addr, n)
  local out = {}
  for i = 0, n - 1 do
    local c = emu:read8(addr + i)
    if c == 0xFF then break end
    if c >= 0xBB and c <= 0xD4 then out[#out + 1] = string.char(65 + c - 0xBB)
    elseif c >= 0xD5 and c <= 0xEE then out[#out + 1] = string.char(97 + c - 0xD5)
    elseif c >= 0xA1 and c <= 0xAA then out[#out + 1] = string.char(48 + c - 0xA1)
    else out[#out + 1] = PUNCT[c] or "?" end
  end
  return table.concat(out)
end
local function str(s)
  return '"' .. tostring(s):gsub('[%c"\\<]', function(c) return string.format("\\u%04x", c:byte()) end) .. '"'
end
local function json(v)
  if type(v) == "string" then return str(v) end
  if type(v) ~= "table" then return tostring(v) end
  local out = {}
  if #v > 0 or next(v) == nil then
    for i = 1, #v do out[i] = json(v[i]) end
    return "[" .. table.concat(out, ",") .. "]"
  end
  for k, x in pairs(v) do out[#out + 1] = str(k) .. ":" .. json(x) end
  return "{" .. table.concat(out, ",") .. "}"
end

-- ---------- version du jeu ----------
local function right_game()
  if not emu then return false end
  if text(SPECIES_NAMES + 13, 13) ~= "Bulbasaur" then return false end
  for i, v in ipairs({ 45, 49, 49, 45, 65, 65 }) do
    if emu:read8(SPECIES_DATA + 36 + i - 1) ~= v then return false end
  end
  return true
end

-- ---------- lecture des Pokémon ----------
-- Les quatre blocs de données sont rangés dans un ordre qui dépend de la personnalité (format de la 3e génération).
local ORDER = {}
for a = 0, 3 do for b = 0, 3 do for c = 0, 3 do for d = 0, 3 do
  if a ~= b and a ~= c and a ~= d and b ~= c and b ~= d and c ~= d then ORDER[#ORDER + 1] = { a, b, c, d } end
end end end end
local function place(personality, block)
  for i, kind in ipairs(ORDER[personality % 24 + 1]) do if kind == block then return i - 1 end end
end
local function pid_text(p, o) return string.format("0x%08X:0x%08X", p, o) end

local function read_mon(addr, boxed)
  local p, o = emu:read32(addr), emu:read32(addr + 4)
  if p == 0 and o == 0 then return nil end
  local flags = emu:read8(addr + 21)
  if flags & 3 ~= 2 or flags & 4 ~= 0 then return nil end -- vide, abîmé ou œuf
  local key, sum = p ~ o, 0
  for i = 0, 11 do local w = emu:read32(addr + 36 + i * 4) ~ key; sum = sum + (w & 0xFFFF) + (w >> 16) end
  if sum & 0xFFFF ~= emu:read16(addr + 30) then return nil end -- le jeu est en train de le réécrire
  local function word(block, i) return emu:read32(addr + 36 + place(p, block) * 12 + i * 4) ~ key end
  local species = word(0, 0) & 0xFFFF
  local data = SPECIES_DATA + species * 36
  local iv, origin, misc = word(3, 1), word(3, 0), word(3, 2)
  local slot = (misc >> 29) & 3
  local ability = slot < 3 and emu:read16(data + 24 + slot * 2) or 0
  if ability == 0 then ability = emu:read16(data + 24) end
  local moves, names = {}, {}
  for i = 0, 3 do
    local id = (word(1, i // 2) >> (16 * (i % 2))) & 0xFFFF
    moves[i + 1] = id
    if N.move[id] and id > 0 then names[#names + 1] = N.move[id] end
  end
  local nature = (word(0, 2) >> 21) & 31
  if nature >= 25 then nature = p % 25 end
  local level
  if boxed then -- pas de niveau en mémoire dans les boîtes : on le retrouve avec l'expérience
    local curve, exp = EXP_TABLE + math.min(emu:read8(data + 21), 7) * 404, word(0, 1)
    level = 1
    while level < 100 and emu:read32(curve + (level + 1) * 4) <= exp do level = level + 1 end
  else level = emu:read8(addr + 88) end
  local item = word(0, 0) >> 16
  local ivs = { iv & 31, (iv >> 5) & 31, (iv >> 10) & 31, (iv >> 20) & 31, (iv >> 25) & 31, (iv >> 15) & 31 }
  local map, location = (origin >> 8) & 0xFF, ""
  if map < 250 then
    local ptr = emu:read32(MAP_NAMES + map * 8 + 4)
    if ptr >= 0x08000000 and ptr < 0x0A000000 then location = text(ptr, 30) end
  end
  return {
    pid = pid_text(p, o), species = N.mon[species] or "?", nick = text(addr + 8, 12), location = location,
    nature = p % 25, ability = N.ab[ability] or "", ivs = ivs, moves = names, level = level,
    hp = boxed and 1 or emu:read16(addr + 90), maxHp = boxed and 1 or emu:read16(addr + 92), where = boxed and "box" or "party",
    item = item, gm = { species, item, level, nature, ability, moves, ivs },
  }
end

local function each_mon()
  local list = {}
  for i = 0, 5 do local m = read_mon(PARTY + i * MON, false); if m then list[#list + 1] = m end end
  local storage = emu:read32(STORAGE_PTR)
  if storage >= 0x02000000 and storage < 0x02040000 then
    for i = 0, 14 * 30 - 1 do local m = read_mon(storage + 4 + i * BOX_MON, true); if m then list[#list + 1] = m end end
  end
  return list
end

-- ---------- historique ----------
local run, events, won, dead, play, battle = nil, {}, {}, {}, nil, nil
local function write(path, content)
  local f = io.open(path .. ".tmp", "w")
  if not f then console:error("Impossible d'écrire " .. path); return end
  f:write(content); f:close()
  if not os.rename(path .. ".tmp", path) then os.remove(path); os.rename(path .. ".tmp", path) end
end
local function history() return DIR .. "../app/history-null-" .. run .. ".jsonl" end
local function remember(line)
  events[#events + 1] = line
  local pid = line:match('"type":"death"') and line:match('"pid":"([^"]+)"')
  if pid then dead[pid] = true end
  local id, name = line:match('"id":(%d+)'), line:match('"name":"([^"]*)"')
  if line:match('"type":"win"') and id then won[tonumber(id)] = name end
end
local function emit(ev)
  ev.playTime = play
  local line = json(ev)
  remember(line)
  local f = io.open(history(), "a")
  if f then f:write(line, "\n"); f:close() end
end
-- Au chargement d'une save : on relit l'historique et on retire ce qui est arrivé après le temps de jeu actuel.
local function load_history()
  events, won, dead, battle = {}, {}, {}, nil
  local f, dropped = io.open(history(), "r"), {}
  if not f then return end
  for line in f:lines() do
    local t = tonumber(line:match('"playTime":(%d+)'))
    if t and t > play then dropped[#dropped + 1] = line elseif line ~= "" then remember(line) end
  end
  f:close()
  if #dropped > 0 then
    local bak = io.open(history() .. ".bak", "a")
    if bak then bak:write(table.concat(dropped, "\n"), "\n"); bak:close() end
    write(history(), #events > 0 and table.concat(events, "\n") .. "\n" or "")
  end
end

local function badges()
  local n = 0
  for id in pairs(won) do if LEADERS[id] then n = n + 1 end end
  return n
end

-- ---------- combats de dresseurs ----------
local function battle_mon(b)
  local a = BATTLE_MONS + b * BATTLE_SIZE
  return a, emu:read16(a), emu:read16(a + 0x2a)
end
-- lequel de tes Pokémon occupe cet emplacement : sa personnalité figure dans la structure de combat
local function mine(a)
  for i = 0, 5 do
    local p = PARTY + i * MON
    local pid, ot = emu:read32(p), emu:read32(p + 4)
    if pid ~= 0 then
      for off = 0x44, BATTLE_SIZE - 4, 4 do
        if emu:read32(a + off) == pid then return pid_text(pid, ot) end
      end
    end
  end
end
local function open_battle()
  local opp = emu:read16(OPPONENT)
  local team = {}
  for i = 0, 5 do local m = read_mon(ENEMY + i * MON, false); if m then team[#team + 1] = m.species end end
  battle = { id = opp, name = text(TRAINERS + opp * 0x28, 12), bid = play .. "-" .. opp, double = emu:read32(BATTLE_TYPE) & 1 == 1,
    sent = {}, foe = {}, frames = 0, n = 0 }
  emit({ type = "battle", bid = battle.bid, opp = tostring(opp), trainer = battle.name, team = team })
end
local function fight()
  local inside = (emu:read8(IN_BATTLE) >> 1) & 1 == 1
  if not inside then
    if battle then
      if emu:read8(OUTCOME) == 1 and not won[battle.id] then emit({ type = "win", id = battle.id, name = battle.name }) end
      battle = nil
    end
    return
  end
  if emu:read32(BATTLE_TYPE) & 8 == 0 then return end -- combat sauvage
  if not battle then open_battle() end
  battle.frames = battle.frames + 1
  if battle.frames < 90 then return end -- la mémoire garde un moment le combat précédent
  for _, b in ipairs(battle.double and { 0, 2 } or { 0 }) do
    local a, species, hp = battle_mon(b)
    local pid = species > 0 and hp > 0 and mine(a)
    if pid and battle.sent[b] ~= pid then
      emit({ type = "appear", bid = battle.bid, pid = pid, lead = battle.sent[b] == nil })
      battle.sent[b] = pid
    end
  end
  for _, b in ipairs(battle.double and { 1, 3 } or { 1 }) do
    local a, species, hp = battle_mon(b)
    local who = species
    local seen = battle.foe[b]
    if seen and seen.who == who and seen.species == species and seen.hp > 0 and hp == 0 then
      local att = emu:read8(ATTACKER)
      local pid = battle.sent[(att == 0 or att == 2) and att or 0] or battle.sent[0]
      if pid then
        battle.n = battle.n + 1
        emit({ type = "kill", pid = pid, split = badges() + 1, trainer = battle.name, key = battle.bid .. "-" .. battle.n,
          enemy = battle.name .. "'s " .. (N.mon[species] or "?") })
      end
    end
    battle.foe[b] = { who = who, species = species, hp = hp }
  end
end

-- ---------- boucle ----------
local function publish()
  local mons = each_mon()
  for _, m in ipairs(mons) do
    if m.where == "party" and m.hp == 0 and not dead[m.pid] then emit({ type = "death", pid = m.pid }) end
  end
  local list, ids, beaten = {}, {}, {}
  for i, m in ipairs(mons) do list[i] = json(m) end
  for id in pairs(won) do ids[#ids + 1] = id end
  table.sort(ids)
  for i, id in ipairs(ids) do beaten[i] = json({ id = id, name = won[id] }) end
  write(OUT, "window.onLive({\"run\":" .. str(run) .. ",\"playTime\":" .. play .. ",\"updated\":" .. os.time()
    .. ",\"badges\":" .. badges() .. ",\"mons\":[" .. table.concat(list, ",") .. "],\"defeated\":[" .. table.concat(beaten, ",")
    .. "],\"events\":[" .. table.concat(events, ",") .. "]});\n")
end

local frame, ok, warned = 0, false, false
-- Le jeu déplace sa sauvegarde en mémoire (changement de carte, début de combat) : une lecture isolée peut
-- être fausse. Un retour en arrière ou un changement de partie n'est cru que s'il dure deux secondes.
local cand
local function settled(id, pt)
  if not cand or cand.id ~= id or pt < cand.last or pt > cand.last + 3 then cand = { id = id, from = pt, n = 0 } end
  cand.last, cand.n = pt, cand.n + 1
  if cand.n >= 120 then local from = cand.from; cand = nil; return from end
end

local function step()
  frame = frame + 1
  if not emu then return end
  if frame % 60 == 1 then
    ok = right_game()
    if not ok and not warned then warned = true; console:log("Tracker Null : ce jeu n'est pas Pokémon Null 1.2.6, rien n'est lu.") end
  end
  if not ok then return end
  local sb2 = emu:read32(SB2_PTR)
  if sb2 < 0x02000000 or sb2 >= 0x02040000 then return end
  local id = emu:read16(sb2 + 10) | emu:read16(sb2 + 12) << 16
  local pt = emu:read16(sb2 + 14) * 3600 + emu:read8(sb2 + 16) * 60 + emu:read8(sb2 + 17)
  if id == 0 or emu:read8(PARTY - 3) == 0 then return end -- écran titre ou pas encore de Pokémon
  local name = string.format("0x%08X", id)
  if name ~= run or not play or pt < play or pt > play + 3 then
    local from = settled(name, pt)
    if not from then return end
    run, play = name, from; load_history()
  else cand = nil end
  play = pt
  fight()
  if frame % 60 == 0 and not battle then publish() end
end

if NUL_CB then callbacks:remove(NUL_CB) end
NUL_CB = callbacks:add("frame", function()
  local good, err = pcall(step)
  if not good and frame % 300 == 0 then console:error("Tracker Null : " .. tostring(err)) end
end)
console:log("Tracker Null chargé : ouvre app/null.html")
