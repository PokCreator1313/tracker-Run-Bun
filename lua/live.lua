-- Tracker live Run & Bun : charger ce fichier dans mGBA (Tools > Scripting > File > Load script).
-- Lecture seule : rien n'est écrit dans la mémoire du jeu. Écrit app/live.js, que la page relit.
local dir = debug.getinfo(1, "S").source:match("^@(.*[/\\])") or "./"
package.path = dir .. "vendor/?.lua;" .. package.path
for _, n in ipairs({ "addresses", "gen3", "json", "battle", "mons", "sync" }) do package.loaded[n] = nil end
local A, G, J = require("addresses"), require("gen3"), require("json")
local Battle, Mons = require("battle"), require("mons")

-- Version française : le script et la page attendent les noms anglais, on les rend aux adresses traduites.
local NOMS, decode = dofile(dir .. "noms_en.lua"), G.decode_string
function G.decode_string(mem, addr, n) return NOMS[addr] or decode(mem, addr, n) end

local ok, why = G.verify(emu)
if not ok then console:log("Ce n'est pas Run & Bun 1.0.7 (" .. why .. ")"); return end

-- tables de la ROM
local SPECIES_DATA, ABILITY_NAMES, MOVE_NAMES = 0x083B7CE0, 0x083AC0C9, 0x083A4486
-- Le nom en tête de table peut être celui de l'id 0 ou 1 : on le vérifie sur "Pound" (id 1).
local MOVE_OFF = G.decode_string(emu, MOVE_NAMES, 13) == "Pound" and 1 or 0
local OUT = dir .. "../app/live.js"
local run, events, play_time, frame = nil, {}, nil, 0
local cache = {} -- pid -> dernière lecture valide

local function hist_path() return dir .. "../app/history-" .. tostring(run) .. ".jsonl" end

local function write_file(path, text)
  local f = io.open(path .. ".tmp", "w")
  if not f then console:log("Impossible d'écrire " .. path); return end
  f:write(text); f:close()
  -- Windows refuse de renommer sur un fichier existant : on retire d'abord l'ancien.
  if not os.rename(path .. ".tmp", path) then
    os.remove(path)
    if not os.rename(path .. ".tmp", path) then console:log("Impossible de mettre à jour " .. path) end
  end
end

-- L'historique est gardé ligne par ligne (JSON) : pas besoin de le décoder ici.
local function load_history()
  events = {}
  local f = io.open(hist_path(), "r")
  if not f then return end
  for line in f:lines() do if line ~= "" then events[#events + 1] = line end end
  f:close()
end

local function save_history() write_file(hist_path(), table.concat(events, "\n") .. "\n") end

-- Retire ce qui s'est passé après `pt` (savestate ou save plus ancienne rechargée), avec une copie .bak.
local function prune(pt)
  local kept = {}
  for _, line in ipairs(events) do
    local t = tonumber(line:match('"playTime":(%d+)'))
    if not t or t <= pt then kept[#kept + 1] = line end
  end
  if #kept < #events then
    write_file(hist_path() .. "." .. os.time() .. ".bak", table.concat(events, "\n") .. "\n")
    events = kept; save_history()
  end
end

local battle -- créé plus bas
local function emit(ev)
  if not run then return false end
  -- pour le cimetière : mort face à un dresseur (lequel) ou face à un Pokémon sauvage
  if ev.type == "death" and battle then
    ev.wild = not battle.trainer
    if battle.trainer then ev.opp = tostring(battle.opponent) end
  end
  ev.playTime = play_time
  events[#events + 1] = J.encode(ev)
  save_history()
  console:log(events[#events])
  return true
end

battle = Battle.new(emu, emit, function() end)
local mons = Mons.new(emu, emit, function() end)
package.loaded.entries = nil
local entries = dofile(dir .. "entries.lua").new(emu, emit)
entries:reset()

local function details(addr, box)
  local m = G.read_mon(emu, addr, box)
  if not m or not m.valid or m.egg then return m and cache[m.pid] end
  local pid = m.personality
  local key, perm = pid ~ m.ot_id, G.PERM[pid % 24 + 1]
  local function word(s, i) return emu:read32(addr + 32 + perm[s + 1] * 12 + i * 4) ~ key end
  local iv, last = word(3, 1), word(3, 2)
  local moves = {}
  for i = 0, 3 do
    local id = (word(1, i // 2) >> (16 * (i % 2))) & 0xFFFF
    if id > 0 and id < 779 then moves[#moves + 1] = G.decode_string(emu, MOVE_NAMES + (id - MOVE_OFF) * 13, 13) end
  end
  local base = SPECIES_DATA + m.species * 36
  local slot = (last >> 29) & 3
  local ab = slot < 3 and emu:read16(base + 24 + slot * 2) or 0
  if ab == 0 then ab = emu:read16(base + 24) end
  local out = {
    pid = m.pid, species = G.species_name(emu, m.species), nick = m.nick,
    location = G.map_name(emu, m.met_location), nature = pid % 25,
    ability = ab > 0 and G.decode_string(emu, ABILITY_NAMES + ab * 17, 17) or "",
    ivs = { (iv >> 1) & 31, (iv >> 6) & 31, (iv >> 11) & 31, (iv >> 21) & 31, (iv >> 26) & 31, (iv >> 16) & 31 },
    moves = moves, level = m.level, hp = m.hp, maxHp = m.max_hp, where = box and "box" or "party",
    -- pour le calculateur : numéro d'espèce, objet tenu, expérience (niveau au PC) et nature effective
    sid = m.species, item = word(0, 0) >> 16, exp = word(0, 1),
    nat = ((word(0, 2) >> 16) & 0x1F) == 26 and pid % 25 or (word(0, 2) >> 16) & 0x1F,
  }
  cache[m.pid] = out
  return out
end

local function publish()
  local list = {}
  G.each_slot(emu, function(addr, box)
    local d = details(addr, box)
    if d then list[#list + 1] = J.encode(d) end
  end)
  local head = J.encode({
    run = tostring(run), playTime = play_time, updated = os.time(), badges = G.leaders_defeated(emu),
  })
  local defeated = {}
  for _, id in ipairs(G.defeated_trainers(emu) or {}) do
    local name = G.trainer_name(emu, id)
    if name ~= "" then defeated[#defeated + 1] = J.encode({ id = id, name = name }) end
  end
  write_file(OUT, "window.onLive(" .. head:sub(1, -2)
    .. ',"mons":[' .. table.concat(list, ",") .. "]"
    .. ',"defeated":[' .. table.concat(defeated, ",") .. "]"
    .. ',"events":[' .. table.concat(events, ",") .. "]});\n")
end

-- Le jeu déplace sa sauvegarde en mémoire (changement de carte, début de combat) : une lecture isolée peut
-- être fausse. Un retour en arrière ou un changement de partie n'est cru que s'il dure deux secondes.
local cand
local function settled(id, pt)
  if not cand or cand.id ~= id or pt < cand.last or pt > cand.last + 3 then cand = { id = id, from = pt, n = 0 } end
  cand.last, cand.n = pt, cand.n + 1
  if cand.n >= 120 then local from = cand.from; cand = nil; return from end
end

local function on_frame()
  local pt = G.play_time(emu)
  local id = pt and G.run_id(emu)
  if not id or tonumber(id) == 0 then return end
  if id ~= run or not play_time or pt < play_time or pt > play_time + 3 then
    local from = settled(id, pt)
    if not from then return end
    if id ~= run then run = id; load_history() end
    prune(from); cache = {}
    battle:reset(); entries:reset(); mons:reset(Mons.LOAD_SETTLE)
  else
    cand = nil
  end
  play_time = pt
  battle:step(); entries:step(pt); mons:step()
  frame = frame + 1
  local fighting = (emu:read8(A.in_battle) >> 1) & 1 == 1
  if frame % 60 == 0 and not fighting then publish() end
end

if RNB_CB then callbacks:remove(RNB_CB) end
RNB_CB = callbacks:add("frame", on_frame)
console:log("Tracker actif : ouvre app/index.html")
