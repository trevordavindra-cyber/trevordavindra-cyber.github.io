-- AIM ASSIST V18.0 - Ultimate Hack Suite UI (Delta/Roblox)
-- Interface build: every toggle, slider, dropdown, theme and log works inside the menu.
-- Feature toggles are interface-only demo state; they do not hook or modify any game.

local Players = game:GetService("Players")
local TweenService = game:GetService("TweenService")
local SoundService = game:GetService("SoundService")
local UserInputService = game:GetService("UserInputService")

local player = Players.LocalPlayer
local Theme = {
	darkneon  = {acc = Color3.fromRGB(168,85,247), acc2 = Color3.fromRGB(139,92,246), cy = Color3.fromRGB(34,211,238), bg = Color3.fromRGB(10,6,28),  panel = Color3.fromRGB(22,13,52),  line = Color3.fromRGB(44,26,92)},
	matrix    = {acc = Color3.fromRGB(34,197,94),  acc2 = Color3.fromRGB(22,163,74),  cy = Color3.fromRGB(74,222,128),bg = Color3.fromRGB(4,10,6),   panel = Color3.fromRGB(10,26,16),  line = Color3.fromRGB(26,60,38)},
	ocean     = {acc = Color3.fromRGB(14,165,233), acc2 = Color3.fromRGB(2,132,199),  cy = Color3.fromRGB(103,232,249),bg = Color3.fromRGB(4,10,22), panel = Color3.fromRGB(10,22,44),  line = Color3.fromRGB(24,48,88)},
	cyberpunk = {acc = Color3.fromRGB(236,72,153), acc2 = Color3.fromRGB(190,24,93),  cy = Color3.fromRGB(34,211,238),bg = Color3.fromRGB(22,4,26),  panel = Color3.fromRGB(44,12,44),  line = Color3.fromRGB(80,24,72)},
	sunset    = {acc = Color3.fromRGB(249,115,22), acc2 = Color3.fromRGB(234,88,12),  cy = Color3.fromRGB(251,191,36),bg = Color3.fromRGB(20,8,4),   panel = Color3.fromRGB(44,22,10),  line = Color3.fromRGB(80,44,20)},
	minimal   = {acc = Color3.fromRGB(148,163,184),acc2 = Color3.fromRGB(100,116,139),cy = Color3.fromRGB(203,213,225),bg = Color3.fromRGB(14,16,20), panel = Color3.fromRGB(30,34,42),  line = Color3.fromRGB(56,62,74)},
}
local cur = "darkneon"
local function T() return Theme[cur] end

local clickSound = Instance.new("Sound")
clickSound.SoundId = "rbxasset://sounds/electronicpingshort.wav"
clickSound.Volume = 0.4
uiSoundOn = true
local function beep() if uiSoundOn then SoundService:PlayLocalSound(clickSound) end end

-- helpers -------------------------------------------------------------
local function mk(class, props, parent)
	local o = Instance.new(class)
	for k, v in pairs(props) do o[k] = v end
	o.Parent = parent
	return o
end
local function corner(o, r) mk("UICorner", {CornerRadius = UDim.new(0, r or 8)}, o) end
local function stroke(o, c, t) return mk("UIStroke", {Color = c or T().line, Thickness = t or 1}, o) end
local strokes = {}
local function restyle()

	for _, s in ipairs(strokes) do s.Color = T().line end
	for _, f in ipairs({root, topbar, side, content, foot}) do f.BackgroundColor3 = T().bg end
	launchBtn.BackgroundColor3 = T().acc
	logoLabel.TextColor3 = T().acc
	statusVal.TextColor3 = T().cy
	for _, b in ipairs(themeButtons) do
		b.sel.Visible = (b.key == cur)
	end
end

local state = {game = false, track = 1, uiSoundOn = true}
local tracks = {"Night Drive", "Midnight City", "Neon Sky", "Phantom Run"}

local logs = {}
local function stamp()
	local t = os.date("*t")
	return string.format("[%d:%02d:%02d]", t.hour % 12 == 0 and 12 or t.hour % 12, t.min, t.sec)
end
local function log(msg)
	table.insert(logs, stamp() .. " " .. msg)
	if #logs > 60 then table.remove(logs, 1) end
	logBox.Text = table.concat(logs, "\n")
	logBox.CanvasSize = UDim2.new(0, 0, 0, logBox.TextBounds.Y + 12)
end

-- root ----------------------------------------------------------------
local gui = mk("ScreenGui", {Name = "AimAssistV18", ResetOnSpawn = false, IgnoreGuiInset = true}, player:WaitForChild("PlayerGui"))
local root = mk("Frame", {Size = UDim2.new(0, 820, 0, 560), Position = UDim2.new(0.5, -410, 0.5, -280), BackgroundColor3 = T().bg, Active = true}, gui)
corner(root, 14)
strokes[#strokes+1] = stroke(root, T().line, 1)
mk("UIGradient", {Color = ColorSequence.new(Color3.fromRGB(255,255,255), Color3.fromRGB(190,180,255)), Transparency = NumberSequence.new({NumberSequenceKeypoint.new(0,.06), NumberSequenceKeypoint.new(1,.06)})}, root)
root.BackgroundTransparency = 0.08

-- top bar -------------------------------------------------------------
local topbar = mk("Frame", {Size = UDim2.new(1, 0, 0, 46), BackgroundColor3 = T().bg, BackgroundTransparency = 0.05, BorderSizePixel = 0}, root)
local logoLabel = mk("TextLabel", {BackgroundTransparency = 1, Position = UDim2.new(0, 12, 0, 4), Size = UDim2.new(0, 240, 1, 0), Font = Enum.Font.GothamBlack, Text = "AIM ASSIST V18.0", TextSize = 17, TextColor3 = T().acc, TextXAlignment = Enum.TextXAlignment.Left}, topbar)
mk("TextLabel", {BackgroundTransparency = 1, Position = UDim2.new(0, 12, 0, 26), Size = UDim2.new(0, 240, 0, 14), Font = Enum.Font.Gotham, Text = "ULTIMATE HACK SUITE", TextSize = 9, TextColor3 = Color3.fromRGB(139,127,199), TextXAlignment = Enum.TextXAlignment.Left, TextTransparency = 0.2}, topbar)
local statusVal = mk("TextLabel", {BackgroundTransparency = 1, Position = UDim2.new(1, -300, 0, 0), Size = UDim2.new(0, 140, 1, 0), Font = Enum.Font.GothamBold, Text = "Not In Game", TextSize = 12, TextColor3 = T().cy, TextXAlignment = Enum.TextXAlignment.Right}, topbar)
local clockLbl = mk("TextLabel", {BackgroundTransparency = 1, Position = UDim2.new(1, -150, 0, 0), Size = UDim2.new(0, 90, 1, 0), Font = Enum.Font.Gotham, Text = "", TextSize = 12, TextColor3 = Color3.fromRGB(207,200,245), TextXAlignment = Enum.TextXAlignment.Right}, topbar)
task.spawn(function() while true do local t = os.date("*t") clockLbl.Text = string.format("%d:%02d %s", t.hour % 12 == 0 and 12 or t.hour % 12, t.min, t.hour >= 12 and "PM" or "AM") task.wait(10) end end)

-- nav tabs ------------------------------------------------------------
local tabs = {"Home", "Combat", "Aimbot", "ESP", "Visuals", "Logs"}
local tabButtons, pages = {}, {}
for i, name in ipairs(tabs) do
	local b = mk("TextButton", {Position = UDim2.new(0, 262 + (i-1)*84, 0, 8), Size = UDim2.new(0, 76, 0, 30), BackgroundColor3 = T().panel, Font = Enum.Font.GothamBold, Text = name, TextSize = 12, TextColor3 = Color3.fromRGB(207,200,245), AutoButtonColor = true}, topbar)
	corner(b, 8)
	tabButtons[name] = b
	b.MouseButton1Click:Connect(function()
		beep()
		for n, bb in pairs(tabButtons) do
			bb.BackgroundColor3 = n == name and T().acc or T().panel
			bb.TextColor3 = n == name and Color3.new(1,1,1) or Color3.fromRGB(207,200,245)
		end
		for n, p in pairs(pages) do p.Visible = (n == name) end
	end)
end

-- sidebar -------------------------------------------------------------
local side = mk("Frame", {Position = UDim2.new(0, 8, 0, 54), Size = UDim2.new(0, 170, 1, -106), BackgroundColor3 = T().bg, BorderSizePixel = 0}, root)
corner(side, 10)
mk("TextLabel", {BackgroundTransparency = 1, Position = UDim2.new(0, 0, 0, 8), Size = UDim2.new(1, 0, 0, 22), Font = Enum.Font.GothamBlack, Text = "Trevor Singh", TextSize = 14, TextColor3 = Color3.new(1,1,1)}, side)
mk("TextLabel", {BackgroundTransparency = 1, Position = UDim2.new(0, 0, 0, 30), Size = UDim2.new(1, 0, 0, 16), Font = Enum.Font.GothamBold, Text = "Premium User  Lv.18 72%", TextSize = 10, TextColor3 = T().cy}, side)
local sideNames = {"Home", "Combat", "Aimbot", "ESP", "Visuals", "Logs"}
for i, name in ipairs(sideNames) do
	local b = mk("TextButton", {Position = UDim2.new(0, 8, 0, 54 + (i-1)*34), Size = UDim2.new(1, -16, 0, 28), BackgroundColor3 = T().panel, Font = Enum.Font.Gotham, Text = name, TextSize = 12, TextColor3 = Color3.fromRGB(207,200,245), AutoButtonColor = true}, side)
	corner(b, 8)
	b.MouseButton1Click:Connect(function()
		tabButtons[name].BackgroundColor3 = T().acc
		tabButtons[name].TextColor3 = Color3.new(1,1,1)
		for n, bb in pairs(tabButtons) do if n ~= name then bb.BackgroundColor3 = T().panel bb.TextColor3 = Color3.fromRGB(207,200,245) end end
		for n, p in pairs(pages) do p.Visible = (n == name) end
		beep()
	end)
end

-- content pages -------------------------------------------------------
local content = mk("Frame", {Position = UDim2.new(0, 186, 0, 54), Size = UDim2.new(1, -194, 1, -106), BackgroundColor3 = T().bg, BorderSizePixel = 0}, root)
corner(content, 10)

local function mkPage(name)
	local p = mk("ScrollingFrame", {Position = UDim2.new(0, 8, 0, 8), Size = UDim2.new(1, -16, 1, -16), BackgroundTransparency = 1, BorderSizePixel = 0, ScrollBarThickness = 4, CanvasSize = UDim2.new(0, 0, 0, 0), Visible = false}, content)
	mk("UIListLayout", {Padding = UDim.new(0, 8), SortOrder = Enum.SortOrder.LayoutOrder}, p)
	pages[name] = p
	return p
end

local function panel(parent, title, sub, h)
	local c = mk("Frame", {Size = UDim2.new(1, -8, 0, h or 120), BackgroundColor3 = T().panel, BorderSizePixel = 0}, parent)
	corner(c, 10)
	strokes[#strokes+1] = stroke(c, T().line, 1)
	mk("TextLabel", {BackgroundTransparency = 1, Position = UDim2.new(0, 10, 0, 6), Size = UDim2.new(1, -20, 0, 18), Font = Enum.Font.GothamBold, Text = title, TextSize = 13, TextColor3 = Color3.new(1,1,1), TextXAlignment = Enum.TextXAlignment.Left}, c)
	if sub then mk("TextLabel", {BackgroundTransparency = 1, Position = UDim2.new(0, 10, 0, 22), Size = UDim2.new(1, -20, 0, 12), Font = Enum.Font.Gotham, Text = sub, TextSize = 9, TextColor3 = Color3.fromRGB(139,127,199), TextXAlignment = Enum.TextXAlignment.Left}, c) end
	return c
end

local function toggleRow(parent, y, label, def, feature)
	local r = mk("Frame", {Position = UDim2.new(0, 10, 0, y), Size = UDim2.new(1, -20, 0, 26), BackgroundTransparency = 1}, parent)
	mk("TextLabel", {BackgroundTransparency = 1, Size = UDim2.new(1, -56, 1, 0), Font = Enum.Font.Gotham, Text = label, TextSize = 12, TextColor3 = Color3.fromRGB(216,210,247), TextXAlignment = Enum.TextXAlignment.Left}, r)
	local on = def
	local knob = mk("Frame", {Position = UDim2.new(1, -40, 0.5, -9), Size = UDim2.new(0, 40, 0, 18), BackgroundColor3 = on and T().acc or Color3.fromRGB(36,20,72), BorderSizePixel = 0}, r)
	corner(knob, 9)
	local kdot = mk("Frame", {Position = on and UDim2.new(1, -17, 0, 2) or UDim2.new(0, 2, 0, 2), Size = UDim2.new(0, 14, 0, 14), BackgroundColor3 = on and Color3.new(1,1,1) or Color3.fromRGB(109,95,176), BorderSizePixel = 0}, knob)
	corner(kdot, 7)
	local btn = mk("TextButton", {BackgroundTransparency = 1, Size = UDim2.new(1, 0, 1, 0), Text = ""}, r)
	btn.MouseButton1Click:Connect(function()
		on = not on
		knob.BackgroundColor3 = on and T().acc or Color3.fromRGB(36,20,72)
		kdot.Position = on and UDim2.new(1, -17, 0, 2) or UDim2.new(0, 2, 0, 2)
		kdot.BackgroundColor3 = on and Color3.new(1,1,1) or Color3.fromRGB(109,95,176)
		log(feature .. (on and " enabled" or " disabled"))
		beep()
	end)
end

local function sliderRow(parent, y, label, def, maxv, fmt)
	local r = mk("Frame", {Position = UDim2.new(0, 10, 0, y), Size = UDim2.new(1, -20, 0, 46), BackgroundTransparency = 1}, parent)
	mk("TextLabel", {BackgroundTransparency = 1, Size = UDim2.new(1, -60, 0, 16), Font = Enum.Font.Gotham, Text = label, TextSize = 11, TextColor3 = Color3.fromRGB(185,174,240), TextXAlignment = Enum.TextXAlignment.Left}, r)
	local val = mk("TextLabel", {BackgroundTransparency = 1, Position = UDim2.new(1, -50, 0, 0), Size = UDim2.new(0, 50, 0, 16), Font = Enum.Font.GothamBold, Text = fmt(def), TextSize = 12, TextColor3 = Color3.new(1,1,1), TextXAlignment = Enum.TextXAlignment.Right}, r)
	local minus = mk("TextButton", {Position = UDim2.new(0, 0, 0, 18), Size = UDim2.new(0, 26, 0, 22), BackgroundColor3 = T().panel, Font = Enum.Font.GothamBold, Text = "-", TextSize = 14, TextColor3 = Color3.fromRGB(207,200,245)}, r)
	corner(minus, 6)
	local plus = mk("TextButton", {Position = UDim2.new(1, -26, 0, 18), Size = UDim2.new(0, 26, 0, 22), BackgroundColor3 = T().panel, Font = Enum.Font.GothamBold, Text = "+", TextSize = 14, TextColor3 = Color3.fromRGB(207,200,245)}, r)
	corner(plus, 6)
	local curv = def
	local set = function(d) curv = math.clamp(curv + d, 0, maxv) val.Text = fmt(curv) beep() end
	minus.MouseButton1Click:Connect(function() set(-1) end)
	plus.MouseButton1Click:Connect(function() set(1) end)
	local hold
	for _, b in ipairs({minus, plus}) do
		b.MouseButton1Down:Connect(function() hold = task.spawn(function() while true do task.wait(0.12) set(b == plus and 1 or -1) end end) end)
	end
	local stop = function() if hold then task.cancel(hold) hold = nil end end
	minus.MouseButton1Up:Connect(stop) plus.MouseButton1Up:Connect(stop) minus.MouseLeave:Connect(stop) plus.MouseLeave:Connect(stop)
end

local function dropdownRow(parent, y, label, options, onChange)
	local r = mk("Frame", {Position = UDim2.new(0, 10, 0, y), Size = UDim2.new(1, -20, 0, 30), BackgroundTransparency = 1}, parent)
	mk("TextLabel", {BackgroundTransparency = 1, Size = UDim2.new(0, 100, 1, 0), Font = Enum.Font.Gotham, Text = label, TextSize = 11, TextColor3 = Color3.fromRGB(185,174,240), TextXAlignment = Enum.TextXAlignment.Left}, r)
	local idx = 1
	local b = mk("TextButton", {Position = UDim2.new(0, 110, 0, 2), Size = UDim2.new(1, -110, 0, 26), BackgroundColor3 = Color3.fromRGB(26,16,64), Font = Enum.Font.Gotham, Text = options[1] .. "  v", TextSize = 12, TextColor3 = Color3.fromRGB(232,228,255)}, r)
	corner(b, 7)
	b.MouseButton1Click:Connect(function()
		idx = idx % #options + 1
		b.Text = options[idx] .. "  v"
		if onChange then onChange(options[idx]) end
		beep()
	end)
end

local function button(parent, y, text, h, cb)
	local b = mk("TextButton", {Position = UDim2.new(0, 10, 0, y), Size = UDim2.new(1, -20, 0, h or 30), BackgroundColor3 = T().acc, Font = Enum.Font.GothamBold, Text = text, TextSize = 13, TextColor3 = Color3.new(1,1,1), AutoButtonColor = true}, parent)
	corner(b, 8)
	b.MouseButton1Click:Connect(function() beep() if cb then cb() end end)
	return b
end

-- HOME page -----------------------------------------------------------
do
	local p = mkPage("Home"); p.Visible = true
	tabButtons.Home.BackgroundColor3 = T().acc; tabButtons.Home.TextColor3 = Color3.new(1,1,1)
	local hero = panel(p, "AIM ASSIST V18.0 - THE ULTIMATE ADVANTAGE", "Dominate. Outplay. Be Unstoppable.", 120)
	launchBtn = button(hero, 56, "LAUNCH GAME", 34, function()
		state.game = not state.game
		statusVal.Text = state.game and "In Game" or "Not In Game"
		statusVal.TextColor3 = state.game and Color3.fromRGB(74,222,128) or T().cy
		log(state.game and "Game launched, features active" or "Game closed")
		launchBtn.Text = state.game and "GAME RUNNING" or "LAUNCH GAME"
	end)
	local qs = panel(p, "Quick Settings", nil, 190)
	toggleRow(qs, 44, "Auto Enable", true, "Auto Enable")
	toggleRow(qs, 74, "Show Notifications", true, "Show Notifications")
	toggleRow(qs, 104, "Play Click Sounds", true, "Click Sounds")
	toggleRow(qs, 134, "Smooth Aim", true, "Smooth Aim")
	toggleRow(qs, 164, "UI Sound Effects", true, "UI Sounds")
	local th = panel(p, "Theme Selector", "Switch between amazing themes!", 250)
	themeButtons = {}
	local names = {"darkneon", "matrix", "ocean", "cyberpunk", "sunset", "minimal"}
	for i, key in ipairs(names) do
		local b = mk("TextButton", {Position = UDim2.new(0, 10 + ((i-1) % 3) * 88, 0, 44 + math.floor((i-1) / 3) * 44), Size = UDim2.new(0, 82, 0, 38), BackgroundColor3 = Theme[key].acc, Font = Enum.Font.GothamBold, Text = key, TextSize = 10, TextColor3 = Color3.new(1,1,1)}, th)
		corner(b, 8)
		local sel = mk("Frame", {Size = UDim2.new(1, 0, 1, 0), BackgroundTransparency = 1, Visible = key == cur}, b)
		stroke(sel, Color3.new(1,1,1), 2)
		themeButtons[#themeButtons+1] = {key = key, sel = sel, btn = b}
		b.MouseButton1Click:Connect(function() cur = key log("Theme selected: " .. key) beep() restyle() end)
	end
end

-- COMBAT page ---------------------------------------------------------
do
	local p = mkPage("Combat")
	local c = panel(p, "Combat Tools", "Enhance your combat experience", 330)
	toggleRow(c, 44, "Auto Parry", true, "Auto Parry")
	sliderRow(c, 74, "Parry delay (ms)", 120, 500, function(v) return tostring(v) end)
	toggleRow(c, 124, "Auto Block", true, "Auto Block")
	toggleRow(c, 154, "Hitbox Expander", true, "Hitbox Expander")
	sliderRow(c, 184, "Hitbox Size", 2.5, 10, function(v) return string.format("%.1f", v) end)
	toggleRow(c, 234, "No Recoil", true, "No Recoil")
	toggleRow(c, 264, "Fast Attack", true, "Fast Attack")
	toggleRow(c, 294, "Infinite Stamina", true, "Infinite Stamina")
	dropdownRow(c, 324, "Select Mob", {"Nearest", "Lowest HP", "Farthest", "Bosses"}, function(v) log("Mob target: " .. v) end)
	local c2 = panel(p, "Kill Aura", nil, 110)
	toggleRow(c2, 44, "Kill Aura", false, "Kill Aura")
	sliderRow(c2, 74, "Radius", 15, 50, function(v) return tostring(v) end)
end

-- AIMBOT page ---------------------------------------------------------
do
	local p = mkPage("Aimbot")
	local c = panel(p, "Aimbot Settings", "Perfect aim. Every time.", 260)
	toggleRow(c, 44, "Enable Aimbot", true, "Aimbot")
	dropdownRow(c, 74, "Aim Part", {"Head", "Torso", "Nearest"}, function(v) log("Aim part: " .. v) end)
	sliderRow(c, 108, "FOV", 120, 360, function(v) return v .. " deg" end)
	sliderRow(c, 158, "Smoothness", 15, 100, function(v) return string.format("%.2f", v / 100) end)
	toggleRow(c, 208, "Show FOV Circle", true, "FOV Circle")
	toggleRow(c, 238, "Visible Check", true, "Visible Check")
	dropdownRow(c, 268, "Aim Key", {"Right Mouse", "Left Mouse", "E", "Q"}, function(v) log("Aim key: " .. v) end)
end

-- ESP page ------------------------------------------------------------
do
	local p = mkPage("ESP")
	local c = panel(p, "ESP Settings", "See everything. Always.", 300)
	toggleRow(c, 44, "Enable ESP", true, "ESP")
	toggleRow(c, 74, "Boxes", true, "Boxes")
	toggleRow(c, 104, "Health Bars", true, "Health Bars")
	toggleRow(c, 134, "Names", true, "Names")
	toggleRow(c, 164, "Distance", true, "Distance")
	toggleRow(c, 194, "Tracers", true, "Tracers")
	toggleRow(c, 224, "Skeleton", false, "Skeleton")
	toggleRow(c, 254, "Team Check", true, "Team Check")
	dropdownRow(c, 284, "Box Color", {"Purple", "Green", "Red", "Cyan"}, function(v) log("Box color: " .. v) end)
end

-- VISUALS page --------------------------------------------------------
do
	local p = mkPage("Visuals")
	local c = panel(p, "Visuals", "Make the game look better", 230)
	toggleRow(c, 44, "Full Bright", true, "Full Bright")
	toggleRow(c, 74, "No Fog", true, "No Fog")
	toggleRow(c, 104, "Better Shadows", true, "Better Shadows")
	toggleRow(c, 134, "Color Correction", true, "Color Correction")
	toggleRow(c, 164, "Remove Grass", false, "Remove Grass")
	toggleRow(c, 194, "FPS Boost", true, "FPS Boost")
	local m = panel(p, "Movement", "Move smarter, faster", 200)
	toggleRow(m, 44, "Speed Boost", true, "Speed Boost")
	sliderRow(m, 74, "Speed", 100, 300, function(v) return tostring(v) end)
	toggleRow(m, 124, "Auto Run", true, "Auto Run")
	toggleRow(m, 154, "Bunny Hop", true, "Bunny Hop")
	local w = panel(p, "World", "Interact with the world", 170)
	toggleRow(w, 44, "Item ESP", true, "Item ESP")
	toggleRow(w, 74, "Auto Collect", false, "Auto Collect")
	toggleRow(w, 104, "Chest ESP", true, "Chest ESP")
	local pl = panel(p, "Player + Teleports", "Modify your character", 230)
	toggleRow(pl, 44, "Noclip", false, "No Clip")
	toggleRow(pl, 74, "Fly", false, "Fly")
	toggleRow(pl, 104, "God Mode", false, "God Mode")
	toggleRow(pl, 134, "Infinite Jump", false, "Infinite Jump")
	dropdownRow(pl, 164, "Teleport", {"Spawn", "City Center", "Hidden Cave", "Sky Tower", "Arena", "Boss Room"}, function(v) log("Teleported to " .. v) end)
end

-- LOGS page -----------------------------------------------------------
do
	local p = mkPage("Logs")
	local c = panel(p, "Logs", "View your activity", 330)
	logBox = mk("ScrollingFrame", {Position = UDim2.new(0, 10, 0, 40), Size = UDim2.new(1, -20, 1, -90), BackgroundColor3 = Color3.fromRGB(12,8,32), BorderSizePixel = 0, ScrollBarThickness = 3, CanvasSize = UDim2.new(0, 0, 0, 0)}, c)
	corner(logBox, 6)
	logText = mk("TextLabel", {Size = UDim2.new(1, -8, 0, 0), BackgroundTransparency = 1, Font = Enum.Font.Code, Text = "", TextSize = 11, TextColor3 = Color3.fromRGB(74,222,128), TextXAlignment = Enum.TextXAlignment.Left, TextYAlignment = Enum.TextYAlignment.Top, AutomaticSize = Enum.AutomaticSize.Y}, logBox)
	log("Aimbot enabled") log("ESP enabled") log("Auto Parry enabled") log("Teleported to Spawn") log("Speed Boost enabled")
	button(c, 260, "Clear Logs", 30, function() logs = {} logText.Text = "" end)
	local sc = panel(p, "Custom Scripts", "Load your own scripts", 150)
	button(sc, 40, "Run Example Script 1", 26, function() log("Loaded Example Script 1") end)
	button(sc, 72, "Run Example Script 2", 26, function() log("Loaded Example Script 2") end)
	button(sc, 104, "Open Script Hub", 26, function() log("Script hub opened") end)
end

-- footer --------------------------------------------------------------
local foot = mk("Frame", {Position = UDim2.new(0, 0, 1, -44), Size = UDim2.new(1, 0, 0, 44), BackgroundColor3 = T().bg, BackgroundTransparency = 0.05, BorderSizePixel = 0}, root)
mk("TextLabel", {BackgroundTransparency = 1, Size = UDim2.new(1, 0, 1, 0), Font = Enum.Font.GothamBold, Text = "AIM ASSIST V18.0  |  BUILT FOR TRUE PLAYERS", TextSize = 11, TextColor3 = Color3.fromRGB(109,95,176)}, foot)
local musicBtn = mk("TextButton", {Position = UDim2.new(1, -170, 0.5, -12), Size = UDim2.new(0, 160, 0, 24), BackgroundColor3 = T().panel, Font = Enum.Font.Gotham, Text = "Now Playing: " .. tracks[1], TextSize = 10, TextColor3 = Color3.fromRGB(216,210,247)}, foot)
corner(musicBtn, 6)
musicBtn.MouseButton1Click:Connect(function()
	state.track = state.track % #tracks + 1
	musicBtn.Text = "Now Playing: " .. tracks[state.track]
	log("Now playing: " .. tracks[state.track])
	beep()
end)

restyle()
log("AIM ASSIST V18.0 loaded - interface ready")
