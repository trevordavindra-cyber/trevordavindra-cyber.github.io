-- AIM ASSIST V18.0 - Ultimate Hack Suite UI (Delta/Roblox) - v3
-- 75% smaller window, draggable from the top bar, minimize button in the top
-- right that folds the whole thing into a small pill you can tap to bring back.
-- Same 1:1 dashboard: top bar, sidebar, hero, quick settings, theme selector,
-- tabs, combat / aimbot / esp / player panels, bottom row, footer.
-- Interface only: every toggle, slider, dropdown and button updates state and logs.
-- Nothing here hooks or modifies any game.

local Players = game:GetService("Players")
local SoundService = game:GetService("SoundService")
local UserInputService = game:GetService("UserInputService")

local player = Players.LocalPlayer

local Theme = {
	darkneon  = {acc = Color3.fromRGB(168,85,247), acc2 = Color3.fromRGB(124,58,237), cy = Color3.fromRGB(34,211,238), bg = Color3.fromRGB(10,6,28),  panel = Color3.fromRGB(19,16,48),  line = Color3.fromRGB(43,33,84)},
	matrix    = {acc = Color3.fromRGB(34,197,94),  acc2 = Color3.fromRGB(21,128,61),  cy = Color3.fromRGB(74,222,128), bg = Color3.fromRGB(4,10,6),   panel = Color3.fromRGB(14,31,20),  line = Color3.fromRGB(30,66,48)},
	ocean     = {acc = Color3.fromRGB(14,165,233), acc2 = Color3.fromRGB(3,105,161),  cy = Color3.fromRGB(103,232,249),bg = Color3.fromRGB(4,10,22), panel = Color3.fromRGB(12,26,46),  line = Color3.fromRGB(30,58,92)},
	cyberpunk = {acc = Color3.fromRGB(236,72,153), acc2 = Color3.fromRGB(190,24,93),  cy = Color3.fromRGB(34,211,238), bg = Color3.fromRGB(26,4,28),  panel = Color3.fromRGB(42,14,44),  line = Color3.fromRGB(87,25,78)},
	sunset    = {acc = Color3.fromRGB(249,115,22), acc2 = Color3.fromRGB(194,65,12),  cy = Color3.fromRGB(251,191,36), bg = Color3.fromRGB(26,13,6),  panel = Color3.fromRGB(42,21,12),  line = Color3.fromRGB(92,46,24)},
	minimal   = {acc = Color3.fromRGB(148,163,184),acc2 = Color3.fromRGB(100,116,139),cy = Color3.fromRGB(203,213,225),bg = Color3.fromRGB(14,16,20), panel = Color3.fromRGB(26,30,38),  line = Color3.fromRGB(46,52,64)},
}
local cur = "darkneon"
local function T() return Theme[cur] end

local clickSound = Instance.new("Sound")
clickSound.SoundId = "rbxasset://sounds/electronicpingshort.wav"
clickSound.Volume = 0.4
local uiSoundOn = true
local function beep()
	if uiSoundOn then SoundService:PlayLocalSound(clickSound) end
end

-- helpers -------------------------------------------------------------
local function mk(class, props, parent)
	local o = Instance.new(class)
	for k, v in pairs(props) do o[k] = v end
	o.Parent = parent
	return o
end
local function corner(o, s) mk("UICorner", {CornerRadius = UDim.new(s or 0.3, 0)}, o) end

local lineStrokes = {}
local function stroke(o)
	local s = mk("UIStroke", {Color = T().line, Thickness = 2}, o)
	lineStrokes[#lineStrokes+1] = s
	return s
end

local bgFrames, panelFrames, accFrames, accTexts = {}, {}, {}, {}
local function tag(t, o) t[#t+1] = o return o end

-- text that scales with the smaller window ----------------------------
local function label(parent, props, max)
	props.TextScaled = true
	local o = mk("TextLabel", props, parent)
	mk("UITextSizeConstraint", {MaxTextSize = max or 44}, o)
	return o
end
local function tbtn(parent, props, max)
	props.TextScaled = true
	local o = mk("TextButton", props, parent)
	mk("UITextSizeConstraint", {MaxTextSize = max or 40}, o)
	return o
end

local toggles = {}
local function setKnob(t)
	t.knob.BackgroundColor3 = t.on and T().acc or Color3.fromRGB(42,32,80)
	t.dot.Position = t.on and UDim2.new(0.6, 0, 0.16, 0) or UDim2.new(0.06, 0, 0.16, 0)
	t.dot.BackgroundColor3 = t.on and Color3.new(1,1,1) or Color3.fromRGB(139,127,199)
end

local navBtns, sideBtns, tabBtns = {}, {}, {}
local function setActive(list, btn)
	for _, b in ipairs(list) do
		local on = (b == btn)
		b.BackgroundColor3 = on and T().acc or T().panel
		b.TextColor3 = on and Color3.new(1,1,1) or Color3.fromRGB(207,200,245)
	end
end

local state = {game = false, track = 1}
local tracks = {"Night Drive", "Midnight City", "Neon Sky", "Phantom Run"}

local logText, logFrame
local function log(msg)
	if not logText then return end
	local t = os.date("*t")
	local stamp = string.format("[%d:%02d:%02d]", (t.hour % 12 == 0) and 12 or (t.hour % 12), t.min, t.sec)
	logText.Text = logText.Text .. stamp .. " " .. msg .. "\n"
	logFrame.CanvasPosition = Vector2.new(0, 100000)
end

-- root: container is draggable, dashboard inside is scaled to 25% -----
local gui = mk("ScreenGui", {Name = "AimAssistV18", ResetOnSpawn = false, IgnoreGuiInset = true}, player:WaitForChild("PlayerGui"))
local container = mk("Frame", {Size = UDim2.fromScale(1, 1), BackgroundTransparency = 1, BorderSizePixel = 0}, gui)
local base = mk("Frame", {Position = UDim2.fromScale(0.375, 0.375), Size = UDim2.fromScale(1, 1), BackgroundColor3 = T().bg, BorderSizePixel = 0, Active = true}, container)
tag(bgFrames, base)
mk("UIScale", {Scale = 0.25}, base)

-- top bar -------------------------------------------------------------
local topbar = mk("Frame", {Size = UDim2.new(1, 0, 0.052, 0), BackgroundColor3 = T().bg, BackgroundTransparency = 0.04, BorderSizePixel = 0, Active = true}, base)
tag(bgFrames, topbar)
local crown = mk("Frame", {Position = UDim2.new(0.008, 0, 0.18, 0), Size = UDim2.new(0.034, 0, 0.64, 0), BackgroundColor3 = T().acc, BorderSizePixel = 0}, topbar)
corner(crown, 0.25)
tag(accFrames, crown)
label(crown, {BackgroundTransparency = 1, Size = UDim2.new(1, 0, 1, 0), Font = Enum.Font.GothamBlack, Text = "A", TextColor3 = Color3.new(1,1,1)}, 60)
tag(accTexts, label(topbar, {BackgroundTransparency = 1, Position = UDim2.new(0.05, 0, 0.08, 0), Size = UDim2.new(0.16, 0, 0.5, 0), Font = Enum.Font.GothamBlack, Text = "AIM ASSIST", TextColor3 = T().acc, TextXAlignment = Enum.TextXAlignment.Left}, 76))
label(topbar, {BackgroundTransparency = 1, Position = UDim2.new(0.05, 0, 0.6, 0), Size = UDim2.new(0.16, 0, 0.3, 0), Font = Enum.Font.GothamBold, Text = "ULTIMATE HACK SUITE", TextColor3 = Color3.fromRGB(139,127,199), TextXAlignment = Enum.TextXAlignment.Left}, 30)
local ver = mk("Frame", {Position = UDim2.new(0.215, 0, 0.22, 0), Size = UDim2.new(0.045, 0, 0.56, 0), BackgroundColor3 = T().panel, BorderSizePixel = 0}, topbar)
corner(ver, 0.3)
tag(panelFrames, ver)
label(ver, {BackgroundTransparency = 1, Size = UDim2.new(1, 0, 1, 0), Font = Enum.Font.GothamBold, Text = "V18.0", TextColor3 = Color3.fromRGB(196,181,253)}, 36)

local navNames = {"Home", "Scripts", "Settings", "Themes", "Logs", "Info"}
for i, name in ipairs(navNames) do
	local b = tbtn(topbar, {Position = UDim2.new(0.27 + (i-1) * 0.093, 0, 0.2, 0), Size = UDim2.new(0.086, 0, 0.6, 0), BackgroundColor3 = (name == "Home") and T().acc or T().panel, Font = Enum.Font.GothamBold, Text = name, TextColor3 = (name == "Home") and Color3.new(1,1,1) or Color3.fromRGB(207,200,245), AutoButtonColor = true, BorderSizePixel = 0}, 40)
	if name == "Home" then tag(accFrames, b) else tag(panelFrames, b) end
	navBtns[#navBtns+1] = b
	b.MouseButton1Click:Connect(function()
		beep()
		setActive(navBtns, b)
		log("Opened " .. name)
	end)
end

local gameLbl = label(topbar, {BackgroundTransparency = 1, Position = UDim2.new(0.72, 0, 0, 0), Size = UDim2.new(0.08, 0, 1, 0), Font = Enum.Font.Gotham, Text = "Game: Not Detected", TextColor3 = Color3.fromRGB(74,222,128), TextXAlignment = Enum.TextXAlignment.Right}, 30)
local fpsLbl = label(topbar, {BackgroundTransparency = 1, Position = UDim2.new(0.805, 0, 0, 0), Size = UDim2.new(0.045, 0, 1, 0), Font = Enum.Font.GothamBold, Text = "FPS: 144", TextColor3 = Color3.fromRGB(74,222,128), TextXAlignment = Enum.TextXAlignment.Right}, 30)
local clockLbl = label(topbar, {BackgroundTransparency = 1, Position = UDim2.new(0.855, 0, 0, 0), Size = UDim2.new(0.04, 0, 1, 0), Font = Enum.Font.GothamBold, Text = "", TextColor3 = Color3.fromRGB(207,200,245), TextXAlignment = Enum.TextXAlignment.Right}, 30)
local minBtn = tbtn(topbar, {Position = UDim2.new(0.902, 0, 0.2, 0), Size = UDim2.new(0.055, 0, 0.6, 0), BackgroundColor3 = T().panel, Font = Enum.Font.GothamBold, Text = "-", TextColor3 = Color3.fromRGB(216,210,247), AutoButtonColor = true, BorderSizePixel = 0}, 60)
tag(panelFrames, minBtn)
task.spawn(function()
	while true do
		local t = os.date("*t")
		clockLbl.Text = string.format("%d:%02d %s", (t.hour % 12 == 0) and 12 or (t.hour % 12), t.min, t.hour >= 12 and "PM" or "AM")
		task.wait(10)
	end
end)
task.spawn(function()
	while true do
		fpsLbl.Text = "FPS: " .. tostring(138 + math.random(0, 22))
		task.wait(1.2)
	end
end)

-- body scroll ---------------------------------------------------------
local scroll = mk("ScrollingFrame", {Position = UDim2.new(0, 0, 0.056, 0), Size = UDim2.new(1, 0, 0.944, 0), BackgroundTransparency = 1, BorderSizePixel = 0, ScrollBarThickness = 3, ScrollBarImageColor3 = Color3.fromRGB(109,40,217), AutomaticCanvasSize = Enum.AutomaticSize.Y, CanvasSize = UDim2.new(0, 0, 0, 0), ScrollingDirection = Enum.ScrollingDirection.Y}, base)

local function card(xf, yf, wf, hf)
	local c = mk("Frame", {Position = UDim2.new(xf, 0, yf, 0), Size = UDim2.new(wf, 0, hf, 0), BackgroundColor3 = T().panel, BorderSizePixel = 0}, scroll)
	corner(c, 0.06)
	stroke(c)
	tag(panelFrames, c)
	return c
end

local function cardTitle(c, title, sub)
	label(c, {BackgroundTransparency = 1, Position = UDim2.new(0.04, 0, 0.05, 0), Size = UDim2.new(0.92, 0, 0.09, 0), Font = Enum.Font.GothamBold, Text = title, TextColor3 = Color3.new(1,1,1), TextXAlignment = Enum.TextXAlignment.Left}, 60)
	if sub then
		label(c, {BackgroundTransparency = 1, Position = UDim2.new(0.04, 0, 0.15, 0), Size = UDim2.new(0.92, 0, 0.06, 0), Font = Enum.Font.Gotham, Text = sub, TextColor3 = Color3.fromRGB(139,127,199), TextXAlignment = Enum.TextXAlignment.Left}, 30)
	end
end

local function body(c, hf, topPad)
	local f = mk("ScrollingFrame", {Position = UDim2.new(0.03, 0, topPad, 0), Size = UDim2.new(0.94, 0, 1 - topPad - 0.03, 0), BackgroundTransparency = 1, BorderSizePixel = 0, ScrollBarThickness = 2, ScrollBarImageColor3 = Color3.fromRGB(109,40,217), AutomaticCanvasSize = Enum.AutomaticSize.Y, CanvasSize = UDim2.new(0, 0, 0, 0)}, c)
	mk("UIListLayout", {Padding = UDim.new(0.02, 0), SortOrder = Enum.SortOrder.LayoutOrder}, f)
	return f, 0.022 / hf
end

local function toggleRow(parent, rh, labelTxt, def, feature)
	local r = mk("Frame", {Size = UDim2.new(0.96, 0, rh, 0), BackgroundTransparency = 1, LayoutOrder = #parent:GetChildren()}, parent)
	label(r, {BackgroundTransparency = 1, Size = UDim2.new(0.82, 0, 0.86, 0), Font = Enum.Font.Gotham, Text = labelTxt, TextColor3 = Color3.fromRGB(216,210,247), TextXAlignment = Enum.TextXAlignment.Left}, 40)
	local t = {on = def, feature = feature}
	t.knob = mk("Frame", {Position = UDim2.new(0.85, 0, 0.18, 0), Size = UDim2.new(0.13, 0, 0.64, 0), BackgroundColor3 = def and T().acc or Color3.fromRGB(42,32,80), BorderSizePixel = 0}, r)
	corner(t.knob, 0.5)
	t.dot = mk("Frame", {Position = def and UDim2.new(0.6, 0, 0.16, 0) or UDim2.new(0.06, 0, 0.16, 0), Size = UDim2.new(0.32, 0, 0.68, 0), BackgroundColor3 = def and Color3.new(1,1,1) or Color3.fromRGB(139,127,199), BorderSizePixel = 0}, t.knob)
	corner(t.dot, 0.5)
	toggles[#toggles+1] = t
	local hit = mk("TextButton", {BackgroundTransparency = 1, Size = UDim2.new(1, 0, 1, 0), Text = ""}, r)
	hit.MouseButton1Click:Connect(function()
		t.on = not t.on
		setKnob(t)
		log(feature .. (t.on and " enabled" or " disabled"))
		beep()
	end)
	return t
end

local function sliderRow(parent, rh, labelTxt, def, maxv, fmt)
	local r = mk("Frame", {Size = UDim2.new(0.96, 0, rh * 1.9, 0), BackgroundTransparency = 1, LayoutOrder = #parent:GetChildren()}, parent)
	label(r, {BackgroundTransparency = 1, Size = UDim2.new(0.58, 0, 0.3, 0), Font = Enum.Font.Gotham, Text = labelTxt, TextColor3 = Color3.fromRGB(185,174,240), TextXAlignment = Enum.TextXAlignment.Left}, 34)
	local val = label(r, {BackgroundTransparency = 1, Position = UDim2.new(0.6, 0, 0, 0), Size = UDim2.new(0.36, 0, 0.3, 0), Font = Enum.Font.GothamBold, Text = fmt(def), TextColor3 = Color3.new(1,1,1), TextXAlignment = Enum.TextXAlignment.Right}, 34)
	local track = mk("Frame", {Position = UDim2.new(0.11, 0, 0.58, 0), Size = UDim2.new(0.78, 0, 0.16, 0), BackgroundColor3 = Color3.fromRGB(36,20,72), BorderSizePixel = 0}, r)
	corner(track, 0.5)
	local fill = mk("Frame", {Size = UDim2.new(math.clamp(def / maxv, 0, 1), 0, 1, 0), BackgroundColor3 = Color3.fromRGB(34,211,238), BorderSizePixel = 0}, track)
	corner(fill, 0.5)
	local minus = tbtn(r, {Position = UDim2.new(0, 0, 0.4, 0), Size = UDim2.new(0.09, 0, 0.5, 0), BackgroundColor3 = T().panel, Font = Enum.Font.GothamBold, Text = "-", TextColor3 = Color3.fromRGB(207,200,245), BorderSizePixel = 0}, 40)
	tag(panelFrames, minus)
	local plus = tbtn(r, {Position = UDim2.new(0.91, 0, 0.4, 0), Size = UDim2.new(0.09, 0, 0.5, 0), BackgroundColor3 = T().panel, Font = Enum.Font.GothamBold, Text = "+", TextColor3 = Color3.fromRGB(207,200,245), BorderSizePixel = 0}, 40)
	tag(panelFrames, plus)
	local curv = def
	local function set(d)
		curv = math.clamp(curv + d, 0, maxv)
		val.Text = fmt(curv)
		fill.Size = UDim2.new(math.clamp(curv / maxv, 0, 1), 0, 1, 0)
		beep()
	end
	minus.MouseButton1Click:Connect(function() set(-1) end)
	plus.MouseButton1Click:Connect(function() set(1) end)
end

local function ddRow(parent, rh, labelTxt, options, cb)
	local r = mk("Frame", {Size = UDim2.new(0.96, 0, rh * 1.2, 0), BackgroundTransparency = 1, LayoutOrder = #parent:GetChildren()}, parent)
	label(r, {BackgroundTransparency = 1, Size = UDim2.new(0.4, 0, 0.9, 0), Font = Enum.Font.Gotham, Text = labelTxt, TextColor3 = Color3.fromRGB(185,174,240), TextXAlignment = Enum.TextXAlignment.Left}, 32)
	local idx = 1
	local b = tbtn(r, {Position = UDim2.new(0.42, 0, 0.1, 0), Size = UDim2.new(0.54, 0, 0.8, 0), BackgroundColor3 = Color3.fromRGB(26,16,64), Font = Enum.Font.Gotham, Text = options[1] .. "  v", TextColor3 = Color3.fromRGB(232,228,255), BorderSizePixel = 0}, 36)
	corner(b, 0.3)
	b.MouseButton1Click:Connect(function()
		idx = idx % #options + 1
		b.Text = options[idx] .. "  v"
		if cb then cb(options[idx]) end
		beep()
	end)
	return b
end

local function colorRow(parent, rh, labelTxt, color)
	local r = mk("Frame", {Size = UDim2.new(0.96, 0, rh * 0.9, 0), BackgroundTransparency = 1, LayoutOrder = #parent:GetChildren()}, parent)
	label(r, {BackgroundTransparency = 1, Size = UDim2.new(0.7, 0, 0.9, 0), Font = Enum.Font.Gotham, Text = labelTxt, TextColor3 = Color3.fromRGB(216,210,247), TextXAlignment = Enum.TextXAlignment.Left}, 36)
	local sw = mk("Frame", {Position = UDim2.new(0.74, 0, 0.15, 0), Size = UDim2.new(0.22, 0, 0.7, 0), BackgroundColor3 = color, BorderSizePixel = 0}, r)
	corner(sw, 0.3)
end

local function bigBtn(parent, rh, text, cb)
	local b = tbtn(parent, {Size = UDim2.new(0.94, 0, rh * 1.3, 0), BackgroundColor3 = T().acc, Font = Enum.Font.GothamBold, Text = text, TextColor3 = Color3.new(1,1,1), AutoButtonColor = true, BorderSizePixel = 0, LayoutOrder = #parent:GetChildren()}, 40)
	corner(b, 0.3)
	tag(accFrames, b)
	b.MouseButton1Click:Connect(function() if cb then cb() end end)
	return b
end

-- ===================== LEFT COLUMN =====================
local pc = card(0.006, 0.004, 0.2, 0.085)
local ava = mk("Frame", {Position = UDim2.new(0.035, 0, 0.2, 0), Size = UDim2.new(0.21, 0, 0.6, 0), BackgroundColor3 = Color3.fromRGB(42,33,80), BorderSizePixel = 0}, pc)
corner(ava, 0.5)
stroke(ava)
label(ava, {BackgroundTransparency = 1, Size = UDim2.new(1, 0, 1, 0), Font = Enum.Font.GothamBlack, Text = "TS", TextColor3 = Color3.fromRGB(34,211,238)}, 40)
tag(accTexts, label(pc, {BackgroundTransparency = 1, Position = UDim2.new(0.28, 0, 0.16, 0), Size = UDim2.new(0.44, 0, 0.3, 0), Font = Enum.Font.GothamBold, Text = "Trevor Singh", TextColor3 = Color3.new(1,1,1), TextXAlignment = Enum.TextXAlignment.Left}, 44))
label(pc, {BackgroundTransparency = 1, Position = UDim2.new(0.28, 0, 0.52, 0), Size = UDim2.new(0.44, 0, 0.22, 0), Font = Enum.Font.Gotham, Text = "Premium User", TextColor3 = Color3.fromRGB(234,179,8), TextXAlignment = Enum.TextXAlignment.Left}, 28)
label(pc, {BackgroundTransparency = 1, Position = UDim2.new(0.035, 0, 0.72, 0), Size = UDim2.new(0.13, 0, 0.22, 0), Font = Enum.Font.Gotham, Text = "Lv. 18", TextColor3 = Color3.fromRGB(139,127,199), TextXAlignment = Enum.TextXAlignment.Left}, 28)
local lvbar = mk("Frame", {Position = UDim2.new(0.17, 0, 0.76, 0), Size = UDim2.new(0.55, 0, 0.12, 0), BackgroundColor3 = Color3.fromRGB(36,20,72), BorderSizePixel = 0}, pc)
corner(lvbar, 0.5)
local lvfill = mk("Frame", {Size = UDim2.new(0.72, 0, 1, 0), BackgroundColor3 = Color3.fromRGB(34,211,238), BorderSizePixel = 0}, lvbar)
corner(lvfill, 0.5)
label(pc, {BackgroundTransparency = 1, Position = UDim2.new(0.74, 0, 0.72, 0), Size = UDim2.new(0.22, 0, 0.22, 0), Font = Enum.Font.Gotham, Text = "72%", TextColor3 = Color3.fromRGB(139,127,199), TextXAlignment = Enum.TextXAlignment.Right}, 28)

local navCard = card(0.006, 0.095, 0.2, 0.405)
local navBody = body(navCard, 0.405, 0.03)
local sideNames = {"Home", "Combat", "Aimbot", "ESP", "Visuals", "Movement", "World", "Player", "Teleports", "Misc", "Settings"}
for _, name in ipairs(sideNames) do
	local b = tbtn(navBody, {Size = UDim2.new(0.96, 0, 0.052, 0), BackgroundColor3 = (name == "Home") and T().acc or T().panel, Font = Enum.Font.GothamBold, Text = name, TextColor3 = (name == "Home") and Color3.new(1,1,1) or Color3.fromRGB(207,200,245), AutoButtonColor = true, BorderSizePixel = 0, LayoutOrder = #navBody:GetChildren()}, 40)
	corner(b, 0.3)
	if name == "Home" then tag(accFrames, b) else tag(panelFrames, b) end
	sideBtns[#sideBtns+1] = b
	b.MouseButton1Click:Connect(function()
		beep()
		setActive(sideBtns, b)
		log("Opened " .. name)
	end)
end

local featCard = card(0.006, 0.508, 0.2, 0.27)
cardTitle(featCard, "Active Features", nil)
label(featCard, {BackgroundTransparency = 1, Position = UDim2.new(0.7, 0, 0.05, 0), Size = UDim2.new(0.26, 0, 0.09, 0), Font = Enum.Font.Gotham, Text = "12/12", TextColor3 = Color3.fromRGB(139,127,199), TextXAlignment = Enum.TextXAlignment.Right}, 30)
local featBody, rF = body(featCard, 0.27, 0.14)
local feats = {"Aimbot", "ESP", "Visuals", "Auto Parry", "Infinite Stamina", "No Clip", "Speed Boost", "Fly", "God Mode", "Anti Ban", "Custom Crosshair", "Auto Farm"}
for _, name in ipairs(feats) do
	local r = mk("Frame", {Size = UDim2.new(0.96, 0, rF * 0.8, 0), BackgroundTransparency = 1, LayoutOrder = #featBody:GetChildren()}, featBody)
	local d = mk("Frame", {Position = UDim2.new(0.03, 0, 0.25, 0), Size = UDim2.new(0.035, 0, 0.5, 0), BackgroundColor3 = Color3.fromRGB(34,197,94), BorderSizePixel = 0}, r)
	corner(d, 0.5)
	label(r, {BackgroundTransparency = 1, Position = UDim2.new(0.09, 0, 0.1, 0), Size = UDim2.new(0.9, 0, 0.8, 0), Font = Enum.Font.Gotham, Text = name, TextColor3 = Color3.fromRGB(216,210,247), TextXAlignment = Enum.TextXAlignment.Left}, 32)
end

local musicCard = card(0.006, 0.786, 0.2, 0.2)
cardTitle(musicCard, "Now Playing", nil)
local trackLbl = label(musicCard, {BackgroundTransparency = 1, Position = UDim2.new(0.05, 0, 0.28, 0), Size = UDim2.new(0.9, 0, 0.26, 0), Font = Enum.Font.GothamBold, Text = tracks[1], TextColor3 = Color3.new(1,1,1), TextXAlignment = Enum.TextXAlignment.Left}, 44)
local function skip(d)
	state.track = ((state.track - 1 + d) % #tracks) + 1
	trackLbl.Text = tracks[state.track]
	log("Now playing: " .. tracks[state.track])
	beep()
end
tbtn(musicCard, {Position = UDim2.new(0.28, 0, 0.6, 0), Size = UDim2.new(0.18, 0, 0.26, 0), BackgroundTransparency = 1, Font = Enum.Font.GothamBold, Text = "|<", TextColor3 = Color3.fromRGB(207,200,245)}, 40).MouseButton1Click:Connect(function() skip(-1) end)
tbtn(musicCard, {Position = UDim2.new(0.54, 0, 0.6, 0), Size = UDim2.new(0.18, 0, 0.26, 0), BackgroundTransparency = 1, Font = Enum.Font.GothamBold, Text = ">", TextColor3 = Color3.fromRGB(207,200,245)}, 40).MouseButton1Click:Connect(function() skip(1) end)
label(musicCard, {BackgroundTransparency = 1, Position = UDim2.new(0.05, 0, 0.88, 0), Size = UDim2.new(0.9, 0, 0.1, 0), Font = Enum.Font.Gotham, Text = "Better. Faster. Stronger.", TextColor3 = Color3.fromRGB(109,95,176)}, 24)

-- ===================== MID COLUMN =====================
local hero = mk("Frame", {Position = UDim2.new(0.212, 0, 0.004, 0), Size = UDim2.new(0.565, 0, 0.245, 0), BackgroundColor3 = Color3.fromRGB(19,12,64), BorderSizePixel = 0}, scroll)
corner(hero, 0.06)
stroke(hero)
tag(panelFrames, hero)
mk("UIGradient", {Color = ColorSequence.new(Color3.fromRGB(40,26,120), Color3.fromRGB(16,10,56)), Rotation = 115}, hero)
label(hero, {BackgroundTransparency = 1, Position = UDim2.new(0.44, 0, 0.12, 0), Size = UDim2.new(0.54, 0, 0.22, 0), Font = Enum.Font.GothamBlack, Text = "AIM ASSIST V18.0", TextColor3 = Color3.new(1,1,1), TextXAlignment = Enum.TextXAlignment.Left}, 110)
label(hero, {BackgroundTransparency = 1, Position = UDim2.new(0.44, 0, 0.38, 0), Size = UDim2.new(0.54, 0, 0.12, 0), Font = Enum.Font.GothamBold, Text = "THE ULTIMATE ADVANTAGE", TextColor3 = Color3.fromRGB(196,181,253), TextXAlignment = Enum.TextXAlignment.Left}, 48)
label(hero, {BackgroundTransparency = 1, Position = UDim2.new(0.44, 0, 0.52, 0), Size = UDim2.new(0.54, 0, 0.1, 0), Font = Enum.Font.Gotham, Text = "Dominate. Outplay. Be Unstoppable.", TextColor3 = Color3.fromRGB(167,139,250), TextXAlignment = Enum.TextXAlignment.Left}, 40)
local launch = tbtn(hero, {Position = UDim2.new(0.46, 0, 0.66, 0), Size = UDim2.new(0.3, 0, 0.22, 0), BackgroundColor3 = T().acc, Font = Enum.Font.GothamBold, Text = "LAUNCH GAME", TextColor3 = Color3.new(1,1,1), AutoButtonColor = true, BorderSizePixel = 0}, 44)
corner(launch, 0.5)
tag(accFrames, launch)
launch.MouseButton1Click:Connect(function()
	state.game = not state.game
	gameLbl.Text = state.game and "Game: Detected" or "Game: Not Detected"
	log(state.game and "Game launched, features active" or "Game closed")
	launch.Text = state.game and "GAME RUNNING" or "LAUNCH GAME"
	beep()
end)

local qs = card(0.655, 0.004, 0.122, 0.16)
cardTitle(qs, "Quick Settings", nil)
local qsBody, rQ = body(qs, 0.16, 0.2)
toggleRow(qsBody, rQ, "Auto Enable", true, "Auto Enable")
toggleRow(qsBody, rQ, "Show Notifications", true, "Show Notifications")
toggleRow(qsBody, rQ, "Play Click Sounds", true, "Click Sounds")
toggleRow(qsBody, rQ, "Smooth Aim", true, "Smooth Aim")
toggleRow(qsBody, rQ, "UI Sound Effects", true, "UI Sounds")

local gstat = card(0.655, 0.172, 0.122, 0.078)
cardTitle(gstat, "Game Status", nil)
label(gstat, {BackgroundTransparency = 1, Position = UDim2.new(0.06, 0, 0.34, 0), Size = UDim2.new(0.88, 0, 0.28, 0), Font = Enum.Font.GothamBold, Text = "Not In Game", TextColor3 = Color3.fromRGB(251,191,36), TextXAlignment = Enum.TextXAlignment.Left}, 44)
label(gstat, {BackgroundTransparency = 1, Position = UDim2.new(0.06, 0, 0.66, 0), Size = UDim2.new(0.88, 0, 0.26, 0), Font = Enum.Font.Gotham, Text = "Join a game to activate features!", TextColor3 = Color3.fromRGB(139,127,199), TextXAlignment = Enum.TextXAlignment.Left}, 26)

local tabNames = {"Combat", "Aimbot", "ESP", "Visuals", "Misc"}
for i, name in ipairs(tabNames) do
	local b = tbtn(scroll, {Position = UDim2.new(0.212 + (i-1) * 0.114, 0, 0.256, 0), Size = UDim2.new(0.108, 0, 0.048, 0), BackgroundColor3 = (name == "Combat") and T().acc or T().panel, Font = Enum.Font.GothamBold, Text = name, TextColor3 = (name == "Combat") and Color3.new(1,1,1) or Color3.fromRGB(207,200,245), AutoButtonColor = true, BorderSizePixel = 0}, 44)
	corner(b, 0.3)
	if name == "Combat" then tag(accFrames, b) else tag(panelFrames, b) end
	tabBtns[#tabBtns+1] = b
	b.MouseButton1Click:Connect(function()
		beep()
		setActive(tabBtns, b)
		log("Tab: " .. name)
	end)
end

local function mainPanel(i, title, sub)
	local c = card(0.212 + (i-1) * 0.145, 0.312, 0.14, 0.44)
	cardTitle(c, title, sub)
	return body(c, 0.44, 0.14)
end

local cb1, r1 = mainPanel(1, "Combat Tools", "Enhance your combat")
toggleRow(cb1, r1, "Auto Parry", true, "Auto Parry")
sliderRow(cb1, r1, "Parry delay (ms)", 120, 500, function(v) return tostring(v) end)
toggleRow(cb1, r1, "Auto Block", true, "Auto Block")
toggleRow(cb1, r1, "Hitbox Expander", true, "Hitbox Expander")
sliderRow(cb1, r1, "Hitbox Size", 2.5, 10, function(v) return string.format("%.1f", v) end)
toggleRow(cb1, r1, "No Recoil", true, "No Recoil")
toggleRow(cb1, r1, "Fast Attack", true, "Fast Attack")
toggleRow(cb1, r1, "Infinite Stamina", true, "Infinite Stamina")
toggleRow(cb1, r1, "Auto Farm", false, "Auto Farm")
ddRow(cb1, r1, "Select Mob", {"Nearest", "Lowest HP", "Farthest", "Bosses"}, function(v) log("Mob target: " .. v) end)
toggleRow(cb1, r1, "Kill Aura", false, "Kill Aura")
sliderRow(cb1, r1, "Radius", 15, 50, function(v) return tostring(v) end)

local cb2, r2 = mainPanel(2, "Aimbot Settings", "Perfect aim. Every time.")
toggleRow(cb2, r2, "Enable Aimbot", true, "Aimbot")
ddRow(cb2, r2, "Aim Part", {"Head", "Torso", "Nearest"}, function(v) log("Aim part: " .. v) end)
sliderRow(cb2, r2, "FOV", 120, 360, function(v) return v .. " deg" end)
sliderRow(cb2, r2, "Smoothness", 15, 100, function(v) return string.format("%.2f", v / 100) end)
toggleRow(cb2, r2, "Show FOV Circle", true, "FOV Circle")
toggleRow(cb2, r2, "Visible Check", true, "Visible Check")
toggleRow(cb2, r2, "Ignore Team", false, "Ignore Team")
ddRow(cb2, r2, "Aim Key", {"Right Mouse", "Left Mouse", "E", "Q"}, function(v) log("Aim key: " .. v) end)
local fovwrap = mk("Frame", {Size = UDim2.new(0.96, 0, r2 * 3, 0), BackgroundTransparency = 1, LayoutOrder = #cb2:GetChildren()}, cb2)
local ring = mk("Frame", {Position = UDim2.new(0.28, 0, 0.05, 0), Size = UDim2.new(0.44, 0, 0.9, 0), BackgroundTransparency = 0.94, BackgroundColor3 = Color3.fromRGB(34,211,238), BorderSizePixel = 0}, fovwrap)
corner(ring, 0.5)
stroke(ring)
label(fovwrap, {BackgroundTransparency = 1, Position = UDim2.new(0.74, 0, 0.4, 0), Size = UDim2.new(0.25, 0, 0.2, 0), Font = Enum.Font.GothamBold, Text = "FOV 120", TextColor3 = Color3.fromRGB(34,211,238), TextXAlignment = Enum.TextXAlignment.Left}, 40)

local cb3, r3 = mainPanel(3, "ESP Settings", "See everything. Always.")
toggleRow(cb3, r3, "Enable ESP", true, "ESP")
toggleRow(cb3, r3, "Boxes", true, "Boxes")
toggleRow(cb3, r3, "Health Bars", true, "Health Bars")
toggleRow(cb3, r3, "Names", true, "Names")
toggleRow(cb3, r3, "Distance", true, "Distance")
toggleRow(cb3, r3, "Tracers", true, "Tracers")
toggleRow(cb3, r3, "Skeleton", false, "Skeleton")
toggleRow(cb3, r3, "Team Check", true, "Team Check")
colorRow(cb3, r3, "Box Color", Color3.fromRGB(168,85,247))
colorRow(cb3, r3, "Name Color", Color3.fromRGB(34,197,94))
colorRow(cb3, r3, "Health Color", Color3.fromRGB(239,68,68))
colorRow(cb3, r3, "Tracer Color", Color3.fromRGB(34,211,238))

local cb4, r4 = mainPanel(4, "Player", "Modify your character")
sliderRow(cb4, r4, "Walk Speed", 50, 200, function(v) return tostring(v) end)
sliderRow(cb4, r4, "Jump Power", 50, 200, function(v) return tostring(v) end)
toggleRow(cb4, r4, "Noclip", false, "No Clip")
toggleRow(cb4, r4, "Fly", false, "Fly")
toggleRow(cb4, r4, "God Mode", false, "God Mode")
toggleRow(cb4, r4, "Infinite Jump", false, "Infinite Jump")
label(cb4, {Size = UDim2.new(0.94, 0, r4, 0), BackgroundTransparency = 1, Font = Enum.Font.GothamBold, Text = "Teleports", TextColor3 = Color3.new(1,1,1), TextXAlignment = Enum.TextXAlignment.Left, LayoutOrder = #cb4:GetChildren()}, 40)
local tpDd = ddRow(cb4, r4, "Location", {"Spawn", "City Center", "Hidden Cave", "Sky Tower", "Arena", "Boss Room"}, function(v) log("Teleported to " .. v) end)
bigBtn(cb4, r4, "TELEPORT", function() log("Teleported to " .. string.gsub(tpDd.Text, "  v$", "")) end)

-- bottom row: 5 cards
local function browCard(i, title)
	local c = card(0.212 + (i-1) * 0.116, 0.768, 0.11, 0.225)
	cardTitle(c, title, nil)
	return body(c, 0.225, 0.18)
end

local v1, rB = browCard(1, "Visuals")
toggleRow(v1, rB, "Full Bright", true, "Full Bright")
toggleRow(v1, rB, "No Fog", true, "No Fog")
toggleRow(v1, rB, "Better Shadows", true, "Better Shadows")
toggleRow(v1, rB, "Color Correction", true, "Color Correction")
toggleRow(v1, rB, "Remove Grass", false, "Remove Grass")
toggleRow(v1, rB, "FPS Boost", true, "FPS Boost")

local v2, rB2 = browCard(2, "Movement")
toggleRow(v2, rB2, "Speed Boost", true, "Speed Boost")
sliderRow(v2, rB2, "Speed", 100, 300, function(v) return tostring(v) end)
toggleRow(v2, rB2, "Auto Run", true, "Auto Run")
toggleRow(v2, rB2, "Bunny Hop", true, "Bunny Hop")
toggleRow(v2, rB2, "Slide", true, "Slide")
toggleRow(v2, rB2, "Wall Climb", false, "Wall Climb")

local v3c, rB3 = browCard(3, "World")
toggleRow(v3c, rB3, "Item ESP", true, "Item ESP")
toggleRow(v3c, rB3, "Auto Collect", false, "Auto Collect")
toggleRow(v3c, rB3, "Chest ESP", true, "Chest ESP")
toggleRow(v3c, rB3, "Auto Open", false, "Auto Open")
sliderRow(v3c, rB3, "Interact Range", 10, 100, function(v) return tostring(v) end)

local v4c, rB4 = browCard(4, "Custom Scripts")
bigBtn(v4c, rB4, "Run Example Script 1", function() log("Loaded Example Script 1") end)
bigBtn(v4c, rB4, "Run Example Script 2", function() log("Loaded Example Script 2") end)
bigBtn(v4c, rB4, "Free Scripts", function() log("Loaded Free Scripts") end)
bigBtn(v4c, rB4, "Open Script Hub", function() log("Script hub opened") end)

local v5 = card(0.212 + 4 * 0.116, 0.768, 0.11, 0.225)
cardTitle(v5, "Logs", nil)
logFrame = mk("ScrollingFrame", {Position = UDim2.new(0.04, 0, 0.18, 0), Size = UDim2.new(0.92, 0, 0.6, 0), BackgroundColor3 = Color3.fromRGB(8,5,22), BorderSizePixel = 0, ScrollBarThickness = 2, AutomaticCanvasSize = Enum.AutomaticSize.Y, CanvasSize = UDim2.new(0, 0, 0, 0)}, v5)
corner(logFrame, 0.06)
logText = mk("TextLabel", {Size = UDim2.new(0.96, 0, 0, 0), BackgroundTransparency = 1, Font = Enum.Font.Code, Text = "", TextSize = 26, TextColor3 = Color3.fromRGB(74,222,128), TextXAlignment = Enum.TextXAlignment.Left, TextYAlignment = Enum.TextYAlignment.Top, AutomaticSize = Enum.AutomaticSize.Y}, logFrame)
local clearBtn = tbtn(v5, {Position = UDim2.new(0.04, 0, 0.82, 0), Size = UDim2.new(0.92, 0, 0.13, 0), BackgroundColor3 = T().acc, Font = Enum.Font.GothamBold, Text = "Clear Logs", TextColor3 = Color3.new(1,1,1), AutoButtonColor = true, BorderSizePixel = 0}, 36)
corner(clearBtn, 0.3)
tag(accFrames, clearBtn)
clearBtn.MouseButton1Click:Connect(function()
	logText.Text = ""
	beep()
end)

-- ===================== RIGHT COLUMN =====================
local thCard = card(0.782, 0.004, 0.212, 0.42)
cardTitle(thCard, "THEME SELECTOR", "Switch between amazing themes!")
local thBtns = {}
local themeNames = {"darkneon", "matrix", "ocean", "cyberpunk", "sunset", "minimal"}
for i, key in ipairs(themeNames) do
	local b = tbtn(thCard, {Position = UDim2.new(0.06 + ((i-1) % 2) * 0.47, 0, 0.22 + math.floor((i-1) / 2) * 0.19, 0), Size = UDim2.new(0.42, 0, 0.16, 0), BackgroundColor3 = Theme[key].acc, Font = Enum.Font.GothamBold, Text = key, TextColor3 = Color3.new(1,1,1), BorderSizePixel = 0}, 32)
	corner(b, 0.2)
	local sel = mk("Frame", {Size = UDim2.new(1, 0, 1, 0), BackgroundTransparency = 1, Visible = (key == cur)}, b)
	mk("UIStroke", {Color = Color3.new(1,1,1), Thickness = 3}, sel)
	thBtns[#thBtns+1] = {key = key, sel = sel}
	b.MouseButton1Click:Connect(function()
		cur = key
		for _, tb in ipairs(thBtns) do tb.sel.Visible = (tb.key == cur) end
		log("Theme selected: " .. key)
		beep()
	end)
end
local applyBtn = tbtn(thCard, {Position = UDim2.new(0.06, 0, 0.82, 0), Size = UDim2.new(0.62, 0, 0.12, 0), BackgroundColor3 = T().acc, Font = Enum.Font.GothamBold, Text = "APPLY THEME", TextColor3 = Color3.new(1,1,1), AutoButtonColor = true, BorderSizePixel = 0}, 40)
corner(applyBtn, 0.3)
tag(accFrames, applyBtn)
applyBtn.MouseButton1Click:Connect(function()
	recolor()
	log("Theme applied: " .. cur)
	beep()
end)
local gear = tbtn(thCard, {Position = UDim2.new(0.72, 0, 0.82, 0), Size = UDim2.new(0.22, 0, 0.12, 0), BackgroundColor3 = T().panel, Font = Enum.Font.GothamBold, Text = "S", TextColor3 = Color3.fromRGB(139,127,199), BorderSizePixel = 0}, 32)
corner(gear, 0.3)
tag(panelFrames, gear)
gear.MouseButton1Click:Connect(function() beep() end)

-- footer --------------------------------------------------------------
local foot = mk("Frame", {Position = UDim2.new(0, 0, 0.955, 0), Size = UDim2.new(1, 0, 0.045, 0), BackgroundColor3 = T().bg, BackgroundTransparency = 0.04, BorderSizePixel = 0}, base)
tag(bgFrames, foot)
label(foot, {BackgroundTransparency = 1, Position = UDim2.new(0.01, 0, 0.1, 0), Size = UDim2.new(0.8, 0, 0.8, 0), Font = Enum.Font.GothamBold, Text = "AIM ASSIST V18.0  |  BUILT FOR TRUE PLAYERS", TextColor3 = Color3.fromRGB(109,95,176), TextXAlignment = Enum.TextXAlignment.Left}, 40)
local soundBtn = tbtn(foot, {Position = UDim2.new(0.82, 0, 0.2, 0), Size = UDim2.new(0.15, 0, 0.6, 0), BackgroundColor3 = T().panel, Font = Enum.Font.GothamBold, Text = "UI Sound: ON", TextColor3 = Color3.fromRGB(216,210,247), BorderSizePixel = 0}, 28)
corner(soundBtn, 0.3)
tag(panelFrames, soundBtn)
soundBtn.MouseButton1Click:Connect(function()
	uiSoundOn = not uiSoundOn
	soundBtn.Text = "UI Sound: " .. (uiSoundOn and "ON" or "OFF")
	beep()
end)

-- minimize pill: tap to bring the window back -------------------------
local pill = tbtn(container, {Position = UDim2.fromScale(0.375, 0.375), Size = UDim2.fromOffset(150, 30), BackgroundColor3 = T().acc, Font = Enum.Font.GothamBold, Text = "AIM ASSIST", TextColor3 = Color3.new(1,1,1), AutoButtonColor = true, BorderSizePixel = 0, Visible = false, Active = true}, 22)
corner(pill, 0.5)
stroke(pill)
minBtn.MouseButton1Click:Connect(function()
	base.Visible = false
	pill.Visible = true
	log("Minimized")
	beep()
end)
pill.MouseButton1Click:Connect(function()
	pill.Visible = false
	base.Visible = true
	log("Restored")
	beep()
end)

-- dragging: hold the top bar (or the pill) and move -------------------
local dragging = false
local dragStart, startPos
local function bindDrag(handle)
	handle.InputBegan:Connect(function(input)
		if input.UserInputType == Enum.UserInputType.MouseButton1 or input.UserInputType == Enum.UserInputType.Touch then
			dragging = true
			dragStart = input.Position
			startPos = container.Position
			input.Changed:Connect(function()
				if input.UserInputState == Enum.UserInputState.End then dragging = false end
			end)
		end
	end)
end
UserInputService.InputChanged:Connect(function(input)
	if dragging and (input.UserInputType == Enum.UserInputType.MouseMovement or input.UserInputType == Enum.UserInputType.Touch) then
		local delta = input.Position - dragStart
		container.Position = UDim2.new(startPos.X.Scale, startPos.X.Offset + delta.X, startPos.Y.Scale, startPos.Y.Offset + delta.Y)
	end
end)
bindDrag(topbar)
bindDrag(pill)

-- recolor -------------------------------------------------------------
function recolor()
	for _, s in ipairs(lineStrokes) do s.Color = T().line end
	for _, f in ipairs(bgFrames) do f.BackgroundColor3 = T().bg end
	for _, f in ipairs(panelFrames) do f.BackgroundColor3 = T().panel end
	for _, f in ipairs(accFrames) do f.BackgroundColor3 = T().acc end
	for _, l in ipairs(accTexts) do l.TextColor3 = T().acc end
	for _, t in ipairs(toggles) do setKnob(t) end
	if #navBtns > 0 then setActive(navBtns, navBtns[1]) end
	if #sideBtns > 0 then setActive(sideBtns, sideBtns[1]) end
	if #tabBtns > 0 then setActive(tabBtns, tabBtns[1]) end
end

log("Aimbot enabled")
log("ESP enabled")
log("Auto Parry enabled")
log("Speed Boost enabled")
log("AIM ASSIST V18.0 loaded - 75% smaller, drag the top bar, tap - to minimize")
