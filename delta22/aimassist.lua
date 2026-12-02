-- AIM ASSIST V18.0 - Ultimate Hack Suite UI (Delta/Roblox) - v2
-- 1:1 rebuild of the reference dashboard: top bar, sidebar, hero, quick settings,
-- theme selector, tabs, combat / aimbot / esp / player panels, bottom row, footer.
-- Interface only: every toggle, slider, dropdown and button updates state and logs.
-- Nothing here hooks or modifies any game.

local Players = game:GetService("Players")
local SoundService = game:GetService("SoundService")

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
local clickOn = true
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
local function corner(o, r) mk("UICorner", {CornerRadius = UDim.new(0, r or 8)}, o) end

local lineStrokes = {}
local function stroke(o)
	local s = mk("UIStroke", {Color = T().line, Thickness = 1}, o)
	lineStrokes[#lineStrokes+1] = s
	return s
end

local bgFrames, panelFrames, accFrames, accTexts, cyTexts = {}, {}, {}, {}, {}
local function tag(t, o) t[#t+1] = o return o end

local toggles = {}
local function setKnob(t)
	t.knob.BackgroundColor3 = t.on and T().acc or Color3.fromRGB(42,32,80)
	t.dot.Position = t.on and UDim2.new(1, -17, 0, 2) or UDim2.new(0, 2, 0, 2)
	t.dot.BackgroundColor3 = t.on and Color3.new(1,1,1) or Color3.fromRGB(139,127,199)
end

local sideBtns = {}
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
	logFrame.CanvasSize = UDim2.new(0, 0, 0, logText.TextBounds.Y + 12)
	logFrame.CanvasPosition = Vector2.new(0, math.max(0, logText.TextBounds.Y - logFrame.AbsoluteSize.Y + 40))
end

-- root ----------------------------------------------------------------
local gui = mk("ScreenGui", {Name = "AimAssistV18", ResetOnSpawn = false, IgnoreGuiInset = true}, player:WaitForChild("PlayerGui"))
local base = mk("Frame", {Size = UDim2.new(1, 0, 1, 0), BackgroundColor3 = T().bg, BorderSizePixel = 0}, gui)
tag(bgFrames, base)

-- top bar -------------------------------------------------------------
local topbar = mk("Frame", {Size = UDim2.new(1, 0, 0, 0.052), Position = UDim2.new(0, 0, 0, 0), BackgroundColor3 = T().bg, BackgroundTransparency = 0.04, BorderSizePixel = 0}, base)
tag(bgFrames, topbar)
local crown = mk("Frame", {Position = UDim2.new(0, 8, 0.5, -14), Size = UDim2.new(0, 28, 0, 28), BackgroundColor3 = T().acc, BorderSizePixel = 0}, topbar)
corner(crown, 8)
tag(accFrames, crown)
mk("TextLabel", {BackgroundTransparency = 1, Size = UDim2.new(1, 0, 1, 0), Font = Enum.Font.GothamBlack, Text = "A", TextSize = 16, TextColor3 = Color3.new(1,1,1)}, crown)
local titleBox = mk("Frame", {BackgroundTransparency = 1, Position = UDim2.new(0, 42, 0, 3), Size = UDim2.new(0, 200, 1, -6)}, topbar)
local titleLbl = mk("TextLabel", {BackgroundTransparency = 1, Size = UDim2.new(1, 0, 0, 20), Font = Enum.Font.GothamBlack, Text = "AIM ASSIST", TextSize = 19, TextColor3 = T().acc, TextXAlignment = Enum.TextXAlignment.Left}, titleBox)
tag(accTexts, titleLbl)
mk("TextLabel", {BackgroundTransparency = 1, Position = UDim2.new(0, 0, 0, 22), Size = UDim2.new(1, 0, 0, 10), Font = Enum.Font.GothamBold, Text = "ULTIMATE HACK SUITE", TextSize = 8, TextColor3 = Color3.fromRGB(139,127,199), TextXAlignment = Enum.TextXAlignment.Left}, titleBox)
local ver = mk("TextLabel", {Position = UDim2.new(0, 236, 0.5, -10), Size = UDim2.new(0, 46, 0, 20), BackgroundColor3 = T().panel, Font = Enum.Font.GothamBold, Text = "V18.0", TextSize = 11, TextColor3 = Color3.fromRGB(196,181,253)}, topbar)
corner(ver, 6)
tag(panelFrames, ver)

local navNames = {"Home", "Scripts", "Settings", "Themes", "Logs", "Info"}
local navBtns = {}
for i, name in ipairs(navNames) do
	local b = mk("TextButton", {Position = UDim2.new(0, 300 + (i-1)*96, 0.5, -14), Size = UDim2.new(0, 88, 0, 28), BackgroundColor3 = (name == "Home") and T().acc or T().panel, Font = Enum.Font.GothamBold, Text = name, TextSize = 12, TextColor3 = (name == "Home") and Color3.new(1,1,1) or Color3.fromRGB(207,200,245), AutoButtonColor = true, BorderSizePixel = 0}, topbar)
	corner(b, 8)
	tag(panelFrames, b)
	navBtns[#navBtns+1] = b
	b.MouseButton1Click:Connect(function()
		beep()
		setActive(navBtns, b)
		log("Opened " .. name)
	end)
end

local gameLbl = mk("TextLabel", {BackgroundTransparency = 1, Position = UDim2.new(1, -330, 0, 0), Size = UDim2.new(0, 110, 1, 0), Font = Enum.Font.Gotham, Text = "Game: Not Detected", TextSize = 11, TextColor3 = Color3.fromRGB(74,222,128), TextXAlignment = Enum.TextXAlignment.Right}, topbar)
local fpsLbl = mk("TextLabel", {BackgroundTransparency = 1, Position = UDim2.new(1, -210, 0, 0), Size = UDim2.new(0, 80, 1, 0), Font = Enum.Font.GothamBold, Text = "FPS: 144", TextSize = 11, TextColor3 = Color3.fromRGB(74,222,128), TextXAlignment = Enum.TextXAlignment.Right}, topbar)
local clockLbl = mk("TextLabel", {BackgroundTransparency = 1, Position = UDim2.new(1, -120, 0, 0), Size = UDim2.new(0, 70, 1, 0), Font = Enum.Font.GothamBold, Text = "", TextSize = 11, TextColor3 = Color3.fromRGB(207,200,245), TextXAlignment = Enum.TextXAlignment.Right}, topbar)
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
local scroll = mk("ScrollingFrame", {Position = UDim2.new(0, 0, 0, 0.056), Size = UDim2.new(1, 0, 0.944, 0), BackgroundTransparency = 1, BorderSizePixel = 0, ScrollBarThickness = 4, ScrollBarImageColor3 = Color3.fromRGB(109,40,217), CanvasSize = UDim2.new(0, 0, 0, 0), ScrollingDirection = Enum.ScrollingDirection.Y}, base)
scroll.CanvasSize = UDim2.new(1, 0, 1.02, 0)

local function card(xf, yf, wf, hf)
	local c = mk("Frame", {Position = UDim2.new(xf, 0, yf, 0), Size = UDim2.new(wf, 0, hf, 0), BackgroundColor3 = T().panel, BorderSizePixel = 0}, scroll)
	corner(c, 12)
	stroke(c)
	tag(panelFrames, c)
	return c
end

local function cardTitle(c, title, sub)
	mk("TextLabel", {BackgroundTransparency = 1, Position = UDim2.new(0, 10, 0, 6), Size = UDim2.new(1, -20, 0, 16), Font = Enum.Font.GothamBold, Text = title, TextSize = 12, TextColor3 = Color3.new(1,1,1), TextXAlignment = Enum.TextXAlignment.Left}, c)
	if sub then
		mk("TextLabel", {BackgroundTransparency = 1, Position = UDim2.new(0, 10, 0, 21), Size = UDim2.new(1, -20, 0, 11), Font = Enum.Font.Gotham, Text = sub, TextSize = 9, TextColor3 = Color3.fromRGB(139,127,199), TextXAlignment = Enum.TextXAlignment.Left}, c)
	end
end

local function body(c, topPad)
	local f = mk("ScrollingFrame", {Position = UDim2.new(0, 6, 0, topPad or 36), Size = UDim2.new(1, -12, 1, -(topPad or 36) - 6), BackgroundTransparency = 1, BorderSizePixel = 0, ScrollBarThickness = 3, ScrollBarImageColor3 = Color3.fromRGB(109,40,217), CanvasSize = UDim2.new(0, 0, 0, 0)}, c)
	mk("UIListLayout", {Padding = UDim.new(0, 4), SortOrder = Enum.SortOrder.LayoutOrder}, f)
	return f
end

local function toggleRow(parent, label, def, feature)
	local r = mk("Frame", {Size = UDim2.new(1, -4, 0, 22), BackgroundTransparency = 1, LayoutOrder = #parent:GetChildren()}, parent)
	mk("TextLabel", {BackgroundTransparency = 1, Size = UDim2.new(1, -52, 1, 0), Font = Enum.Font.Gotham, Text = label, TextSize = 11, TextColor3 = Color3.fromRGB(216,210,247), TextXAlignment = Enum.TextXAlignment.Left}, r)
	local t = {on = def, feature = feature}
	t.knob = mk("Frame", {Position = UDim2.new(1, -40, 0.5, -9), Size = UDim2.new(0, 40, 0, 18), BackgroundColor3 = def and T().acc or Color3.fromRGB(42,32,80), BorderSizePixel = 0}, r)
	corner(t.knob, 9)
	t.dot = mk("Frame", {Position = def and UDim2.new(1, -17, 0, 2) or UDim2.new(0, 2, 0, 2), Size = UDim2.new(0, 14, 0, 14), BackgroundColor3 = def and Color3.new(1,1,1) or Color3.fromRGB(139,127,199), BorderSizePixel = 0}, t.knob)
	corner(t.dot, 7)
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

local function sliderRow(parent, label, def, maxv, fmt)
	local r = mk("Frame", {Size = UDim2.new(1, -4, 0, 40), BackgroundTransparency = 1, LayoutOrder = #parent:GetChildren()}, parent)
	mk("TextLabel", {BackgroundTransparency = 1, Size = UDim2.new(1, -64, 0, 14), Font = Enum.Font.Gotham, Text = label, TextSize = 10, TextColor3 = Color3.fromRGB(185,174,240), TextXAlignment = Enum.TextXAlignment.Left}, r)
	local val = mk("TextLabel", {BackgroundTransparency = 1, Position = UDim2.new(1, -60, 0, 0), Size = UDim2.new(0, 60, 0, 14), Font = Enum.Font.GothamBold, Text = fmt(def), TextSize = 11, TextColor3 = Color3.new(1,1,1), TextXAlignment = Enum.TextXAlignment.Right}, r)
	local track = mk("Frame", {Position = UDim2.new(0, 2, 0, 17), Size = UDim2.new(1, -4, 0, 4), BackgroundColor3 = Color3.fromRGB(36,20,72), BorderSizePixel = 0}, r)
	corner(track, 2)
	local fill = mk("Frame", {Size = UDim2.new(math.clamp(def / maxv, 0, 1), 0, 1, 0), BackgroundColor3 = T().cy, BorderSizePixel = 0}, track)
	corner(fill, 2)
	local minus = mk("TextButton", {Position = UDim2.new(0, 0, 0, 14), Size = UDim2.new(0, 24, 0, 22), BackgroundColor3 = T().panel, Font = Enum.Font.GothamBold, Text = "-", TextSize = 13, TextColor3 = Color3.fromRGB(207,200,245), BorderSizePixel = 0}, r)
	corner(minus, 6)
	tag(panelFrames, minus)
	local plus = mk("TextButton", {Position = UDim2.new(1, -24, 0, 14), Size = UDim2.new(0, 24, 0, 22), BackgroundColor3 = T().panel, Font = Enum.Font.GothamBold, Text = "+", TextSize = 13, TextColor3 = Color3.fromRGB(207,200,245), BorderSizePixel = 0}, r)
	corner(plus, 6)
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
	local hold
	for _, b in ipairs({minus, plus}) do
		b.MouseButton1Down:Connect(function()
			hold = task.spawn(function()
				while true do task.wait(0.12) set(b == plus and 1 or -1) end
			end)
		end)
	end
	local function stop() if hold then task.cancel(hold) hold = nil end end
	minus.MouseButton1Up:Connect(stop) plus.MouseButton1Up:Connect(stop)
	minus.MouseLeave:Connect(stop) plus.MouseLeave:Connect(stop)
end

local function ddRow(parent, label, options, cb)
	local r = mk("Frame", {Size = UDim2.new(1, -4, 0, 26), BackgroundTransparency = 1, LayoutOrder = #parent:GetChildren()}, parent)
	mk("TextLabel", {BackgroundTransparency = 1, Size = UDim2.new(0, 96, 1, 0), Font = Enum.Font.Gotham, Text = label, TextSize = 10, TextColor3 = Color3.fromRGB(185,174,240), TextXAlignment = Enum.TextXAlignment.Left}, r)
	local idx = 1
	local b = mk("TextButton", {Position = UDim2.new(0, 100, 0.5, -12), Size = UDim2.new(1, -100, 0, 24), BackgroundColor3 = Color3.fromRGB(26,16,64), Font = Enum.Font.Gotham, Text = options[1] .. "  v", TextSize = 11, TextColor3 = Color3.fromRGB(232,228,255), BorderSizePixel = 0}, r)
	corner(b, 7)
	b.MouseButton1Click:Connect(function()
		idx = idx % #options + 1
		b.Text = options[idx] .. "  v"
		if cb then cb(options[idx]) end
		beep()
	end)
	return b
end

local function colorRow(parent, label, color)
	local r = mk("Frame", {Size = UDim2.new(1, -4, 0, 20), BackgroundTransparency = 1, LayoutOrder = #parent:GetChildren()}, parent)
	mk("TextLabel", {BackgroundTransparency = 1, Size = UDim2.new(1, -60, 1, 0), Font = Enum.Font.Gotham, Text = label, TextSize = 11, TextColor3 = Color3.fromRGB(216,210,247), TextXAlignment = Enum.TextXAlignment.Left}, r)
	local sw = mk("Frame", {Position = UDim2.new(1, -52, 0.5, -8), Size = UDim2.new(0, 48, 0, 16), BackgroundColor3 = color, BorderSizePixel = 0}, r)
	corner(sw, 4)
end

local function bigBtn(parent, text, cb, h)
	local b = mk("TextButton", {Size = UDim2.new(1, -8, 0, h or 30), BackgroundColor3 = T().acc, Font = Enum.Font.GothamBold, Text = text, TextSize = 12, TextColor3 = Color3.new(1,1,1), AutoButtonColor = true, BorderSizePixel = 0, LayoutOrder = #parent:GetChildren()}, parent)
	corner(b, 8)
	tag(accFrames, b)
	b.MouseButton1Click:Connect(function() beep() if cb then cb() end end)
	return b
end

-- ===================== LEFT COLUMN =====================
local pc = card(0.006, 0.004, 0.2, 0.085)
local ava = mk("Frame", {Position = UDim2.new(0, 8, 0.5, -20), Size = UDim2.new(0, 40, 0, 40), BackgroundColor3 = Color3.fromRGB(42,33,80), BorderSizePixel = 0}, pc)
corner(ava, 20)
stroke(ava)
mk("TextLabel", {BackgroundTransparency = 1, Size = UDim2.new(1, 0, 1, 0), Font = Enum.Font.GothamBlack, Text = "TS", TextSize = 14, TextColor3 = Color3.fromRGB(34,211,238)}, ava)
mk("TextLabel", {BackgroundTransparency = 1, Position = UDim2.new(0, 56, 0, 8), Size = UDim2.new(1, -64, 0, 16), Font = Enum.Font.GothamBold, Text = "Trevor Singh", TextSize = 13, TextColor3 = Color3.new(1,1,1), TextXAlignment = Enum.TextXAlignment.Left}, pc)
mk("TextLabel", {BackgroundTransparency = 1, Position = UDim2.new(0, 56, 0, 25), Size = UDim2.new(1, -64, 0, 12), Font = Enum.Font.Gotham, Text = "Premium User", TextSize = 10, TextColor3 = Color3.fromRGB(234,179,8), TextXAlignment = Enum.TextXAlignment.Left}, pc)
mk("TextLabel", {BackgroundTransparency = 1, Position = UDim2.new(0, 8, 0, 52), Size = UDim2.new(0, 60, 0, 12), Font = Enum.Font.Gotham, Text = "Lv. 18", TextSize = 10, TextColor3 = Color3.fromRGB(139,127,199), TextXAlignment = Enum.TextXAlignment.Left}, pc)
local lvbar = mk("Frame", {Position = UDim2.new(0, 50, 0, 55), Size = UDim2.new(1, -120, 0, 5), BackgroundColor3 = Color3.fromRGB(36,20,72), BorderSizePixel = 0}, pc)
corner(lvbar, 3)
local lvfill = mk("Frame", {Size = UDim2.new(0.72, 0, 1, 0), BackgroundColor3 = Color3.fromRGB(34,211,238), BorderSizePixel = 0}, lvbar)
corner(lvfill, 3)
mk("TextLabel", {BackgroundTransparency = 1, Position = UDim2.new(1, -60, 0, 52), Size = UDim2.new(0, 50, 0, 12), Font = Enum.Font.Gotham, Text = "72%", TextSize = 10, TextColor3 = Color3.fromRGB(139,127,199), TextXAlignment = Enum.TextXAlignment.Right}, pc)

local navCard = card(0.006, 0.095, 0.2, 0.405)
local navBody = body(navCard, 6)
local sideNames = {"Home", "Combat", "Aimbot", "ESP", "Visuals", "Movement", "World", "Player", "Teleports", "Misc", "Settings"}
for _, name in ipairs(sideNames) do
	local b = mk("TextButton", {Size = UDim2.new(1, -4, 0, 26), BackgroundColor3 = (name == "Home") and T().acc or T().panel, Font = Enum.Font.GothamBold, Text = name, TextSize = 12, TextColor3 = (name == "Home") and Color3.new(1,1,1) or Color3.fromRGB(207,200,245), AutoButtonColor = true, BorderSizePixel = 0, LayoutOrder = #navBody:GetChildren()}, navBody)
	corner(b, 8)
	if name ~= "Home" then tag(panelFrames, b) else tag(accFrames, b) end
	sideBtns[#sideBtns+1] = b
	b.MouseButton1Click:Connect(function()
		beep()
		setActive(sideBtns, b)
		log("Opened " .. name)
	end)
end

local featCard = card(0.006, 0.508, 0.2, 0.27)
cardTitle(featCard, "Active Features", nil)
mk("TextLabel", {BackgroundTransparency = 1, Position = UDim2.new(1, -40, 0, 6), Size = UDim2.new(0, 34, 0, 16), Font = Enum.Font.Gotham, Text = "12/12", TextSize = 10, TextColor3 = Color3.fromRGB(139,127,199), TextXAlignment = Enum.TextXAlignment.Right}, featCard)
local featBody = body(featCard, 30)
local feats = {"Aimbot", "ESP", "Visuals", "Auto Parry", "Infinite Stamina", "No Clip", "Speed Boost", "Fly", "God Mode", "Anti Ban", "Custom Crosshair", "Auto Farm"}
for _, name in ipairs(feats) do
	local r = mk("Frame", {Size = UDim2.new(1, -4, 0, 18), BackgroundTransparency = 1, LayoutOrder = #featBody:GetChildren()}, featBody)
	local d = mk("Frame", {Position = UDim2.new(0, 4, 0.5, -3.5), Size = UDim2.new(0, 7, 0, 7), BackgroundColor3 = Color3.fromRGB(34,197,94), BorderSizePixel = 0}, r)
	corner(d, 4)
	mk("TextLabel", {BackgroundTransparency = 1, Position = UDim2.new(0, 16, 0, 0), Size = UDim2.new(1, -16, 1, 0), Font = Enum.Font.Gotham, Text = name, TextSize = 10, TextColor3 = Color3.fromRGB(216,210,247), TextXAlignment = Enum.TextXAlignment.Left}, r)
end

local musicCard = card(0.006, 0.786, 0.2, 0.2)
cardTitle(musicCard, "Now Playing", nil)
local trackLbl = mk("TextLabel", {BackgroundTransparency = 1, Position = UDim2.new(0, 10, 0, 28), Size = UDim2.new(1, -20, 0, 16), Font = Enum.Font.GothamBold, Text = tracks[1], TextSize = 12, TextColor3 = Color3.new(1,1,1), TextXAlignment = Enum.TextXAlignment.Left}, musicCard)
local function skip(d)
	state.track = ((state.track - 1 + d) % #tracks) + 1
	trackLbl.Text = tracks[state.track]
	log("Now playing: " .. tracks[state.track])
	beep()
end
mk("TextButton", {Position = UDim2.new(0.5, -46, 0, 50), Size = UDim2.new(0, 28, 0, 24), BackgroundTransparency = 1, Font = Enum.Font.GothamBold, Text = "|<", TextSize = 14, TextColor3 = Color3.fromRGB(207,200,245)}, musicCard).MouseButton1Click:Connect(function() skip(-1) end)
mk("TextButton", {Position = UDim2.new(0.5, -12, 0, 50), Size = UDim2.new(0, 28, 0, 24), BackgroundTransparency = 1, Font = Enum.Font.GothamBold, Text = ">", TextSize = 14, TextColor3 = Color3.fromRGB(207,200,245)}, musicCard).MouseButton1Click:Connect(function() skip(1) end)
mk("TextLabel", {BackgroundTransparency = 1, Position = UDim2.new(0, 0, 1, -40), Size = UDim2.new(1, 0, 0, 14), Font = Enum.Font.Gotham, Text = "Better. Faster. Stronger.", TextSize = 10, TextColor3 = Color3.fromRGB(109,95,176)}, musicCard)

-- ===================== MID COLUMN =====================
local hero = mk("Frame", {Position = UDim2.new(0.212, 0, 0.004, 0), Size = UDim2.new(0.565, 0, 0.245, 0), BackgroundColor3 = Color3.fromRGB(19,12,64), BorderSizePixel = 0}, scroll)
corner(hero, 12)
stroke(hero)
tag(panelFrames, hero)
mk("UIGradient", {Color = ColorSequence.new(Color3.fromRGB(40,26,120), Color3.fromRGB(16,10,56)), Rotation = 115}, hero)
mk("TextLabel", {BackgroundTransparency = 1, Position = UDim2.new(0.44, 0, 0.12, 0), Size = UDim2.new(0.54, 0, 0, 30), Font = Enum.Font.GothamBlack, Text = "AIM ASSIST V18.0", TextSize = 24, TextColor3 = Color3.new(1,1,1), TextXAlignment = Enum.TextXAlignment.Left}, hero)
mk("TextLabel", {BackgroundTransparency = 1, Position = UDim2.new(0.44, 0, 0.36, 0), Size = UDim2.new(0.54, 0, 0, 14), Font = Enum.Font.GothamBold, Text = "THE ULTIMATE ADVANTAGE", TextSize = 11, TextColor3 = Color3.fromRGB(196,181,253), TextXAlignment = Enum.TextXAlignment.Left}, hero)
mk("TextLabel", {BackgroundTransparency = 1, Position = UDim2.new(0.44, 0, 0.5, 0), Size = UDim2.new(0.54, 0, 0, 13), Font = Enum.Font.Gotham, Text = "Dominate. Outplay. Be Unstoppable.", TextSize = 11, TextColor3 = Color3.fromRGB(167,139,250), TextXAlignment = Enum.TextXAlignment.Left}, hero)
local launch = mk("TextButton", {Position = UDim2.new(0.46, 0, 0.62, 0), Size = UDim2.new(0.3, 0, 0, 32), BackgroundColor3 = T().acc, Font = Enum.Font.GothamBold, Text = "LAUNCH GAME", TextSize = 13, TextColor3 = Color3.new(1,1,1), AutoButtonColor = true, BorderSizePixel = 0}, hero)
corner(launch, 16)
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
local qsBody = body(qs, 28)
toggleRow(qsBody, "Auto Enable", true, "Auto Enable")
toggleRow(qsBody, "Show Notifications", true, "Show Notifications")
toggleRow(qsBody, "Play Click Sounds", true, "Click Sounds")
toggleRow(qsBody, "Smooth Aim", true, "Smooth Aim")
toggleRow(qsBody, "UI Sound Effects", true, "UI Sounds")

local gstat = card(0.655, 0.172, 0.122, 0.078)
cardTitle(gstat, "Game Status", nil)
mk("TextLabel", {BackgroundTransparency = 1, Position = UDim2.new(0, 10, 0, 26), Size = UDim2.new(1, -20, 0, 14), Font = Enum.Font.GothamBold, Text = "Not In Game", TextSize = 12, TextColor3 = Color3.fromRGB(251,191,36), TextXAlignment = Enum.TextXAlignment.Left}, gstat)
mk("TextLabel", {BackgroundTransparency = 1, Position = UDim2.new(0, 10, 0, 42), Size = UDim2.new(1, -20, 0, 12), Font = Enum.Font.Gotham, Text = "Join a game to activate features!", TextSize = 9, TextColor3 = Color3.fromRGB(139,127,199), TextXAlignment = Enum.TextXAlignment.Left}, gstat)

local tabNames = {"Combat", "Aimbot", "ESP", "Visuals", "Misc"}
local tabBtns = {}
for i, name in ipairs(tabNames) do
	local b = mk("TextButton", {Position = UDim2.new(0.212 + (i-1) * 0.114, 0, 0.256, 0), Size = UDim2.new(0.108, 0, 0.048, 0), BackgroundColor3 = (name == "Combat") and T().acc or T().panel, Font = Enum.Font.GothamBold, Text = name, TextSize = 12, TextColor3 = (name == "Combat") and Color3.new(1,1,1) or Color3.fromRGB(207,200,245), AutoButtonColor = true, BorderSizePixel = 0}, scroll)
	corner(b, 10)
	if name == "Combat" then tag(accFrames, b) else tag(panelFrames, b) end
	tabBtns[#tabBtns+1] = b
	b.MouseButton1Click:Connect(function()
		beep()
		setActive(tabBtns, b)
		log("Tab: " .. name)
	end)
end

-- main 4 panels
local function mainPanel(i, title, sub)
	local c = card(0.212 + (i-1) * 0.145, 0.312, 0.14, 0.44)
	cardTitle(c, title, sub)
	return body(c, 38)
end

local cb1 = mainPanel(1, "Combat Tools", "Enhance your combat")
toggleRow(cb1, "Auto Parry", true, "Auto Parry")
sliderRow(cb1, "Parry delay (ms)", 120, 500, function(v) return tostring(v) end)
toggleRow(cb1, "Auto Block", true, "Auto Block")
toggleRow(cb1, "Hitbox Expander", true, "Hitbox Expander")
sliderRow(cb1, "Hitbox Size", 2.5, 10, function(v) return string.format("%.1f", v) end)
toggleRow(cb1, "No Recoil", true, "No Recoil")
toggleRow(cb1, "Fast Attack", true, "Fast Attack")
toggleRow(cb1, "Infinite Stamina", true, "Infinite Stamina")
toggleRow(cb1, "Auto Farm", false, "Auto Farm")
ddRow(cb1, "Select Mob", {"Nearest", "Lowest HP", "Farthest", "Bosses"}, function(v) log("Mob target: " .. v) end)
toggleRow(cb1, "Kill Aura", false, "Kill Aura")
sliderRow(cb1, "Radius", 15, 50, function(v) return tostring(v) end)

local cb2 = mainPanel(2, "Aimbot Settings", "Perfect aim. Every time.")
toggleRow(cb2, "Enable Aimbot", true, "Aimbot")
ddRow(cb2, "Aim Part", {"Head", "Torso", "Nearest"}, function(v) log("Aim part: " .. v) end)
sliderRow(cb2, "FOV", 120, 360, function(v) return v .. " deg" end)
sliderRow(cb2, "Smoothness", 15, 100, function(v) return string.format("%.2f", v / 100) end)
toggleRow(cb2, "Show FOV Circle", true, "FOV Circle")
toggleRow(cb2, "Visible Check", true, "Visible Check")
toggleRow(cb2, "Ignore Team", false, "Ignore Team")
ddRow(cb2, "Aim Key", {"Right Mouse", "Left Mouse", "E", "Q"}, function(v) log("Aim key: " .. v) end)
local fovwrap = mk("Frame", {Size = UDim2.new(1, -4, 0, 84), BackgroundTransparency = 1, LayoutOrder = #cb2:GetChildren()}, cb2)
local ring = mk("Frame", {Position = UDim2.new(0.5, -34, 0, 4), Size = UDim2.new(0, 68, 0, 68), BackgroundTransparency = 0.94, BackgroundColor3 = Color3.fromRGB(34,211,238), BorderSizePixel = 0}, fovwrap)
corner(ring, 34)
stroke(ring)
mk("TextLabel", {BackgroundTransparency = 1, Position = UDim2.new(0.5, 6, 0.5, -8), Size = UDim2.new(0, 60, 0, 16), Font = Enum.Font.GothamBold, Text = "FOV 120", TextSize = 11, TextColor3 = Color3.fromRGB(34,211,238), TextXAlignment = Enum.TextXAlignment.Left}, fovwrap)

local cb3 = mainPanel(3, "ESP Settings", "See everything. Always.")
toggleRow(cb3, "Enable ESP", true, "ESP")
toggleRow(cb3, "Boxes", true, "Boxes")
toggleRow(cb3, "Health Bars", true, "Health Bars")
toggleRow(cb3, "Names", true, "Names")
toggleRow(cb3, "Distance", true, "Distance")
toggleRow(cb3, "Tracers", true, "Tracers")
toggleRow(cb3, "Skeleton", false, "Skeleton")
toggleRow(cb3, "Team Check", true, "Team Check")
colorRow(cb3, "Box Color", Color3.fromRGB(168,85,247))
colorRow(cb3, "Name Color", Color3.fromRGB(34,197,94))
colorRow(cb3, "Health Color", Color3.fromRGB(239,68,68))
colorRow(cb3, "Tracer Color", Color3.fromRGB(34,211,238))

local cb4 = mainPanel(4, "Player", "Modify your character")
sliderRow(cb4, "Walk Speed", 50, 200, function(v) return tostring(v) end)
sliderRow(cb4, "Jump Power", 50, 200, function(v) return tostring(v) end)
toggleRow(cb4, "Noclip", false, "No Clip")
toggleRow(cb4, "Fly", false, "Fly")
toggleRow(cb4, "God Mode", false, "God Mode")
toggleRow(cb4, "Infinite Jump", false, "Infinite Jump")
local tpLbl = mk("TextLabel", {Size = UDim2.new(1, -4, 0, 14), BackgroundTransparency = 1, Font = Enum.Font.GothamBold, Text = "Teleports", TextSize = 11, TextColor3 = Color3.new(1,1,1), TextXAlignment = Enum.TextXAlignment.Left, LayoutOrder = #cb4:GetChildren()}, cb4)
local tpDd = ddRow(cb4, "Location", {"Spawn", "City Center", "Hidden Cave", "Sky Tower", "Arena", "Boss Room"}, function(v) log("Teleported to " .. v) end)
bigBtn(cb4, "TELEPORT", function() log("Teleported to " .. string.gsub(tpDd.Text, "  v$", "")) end, 28)

-- bottom row: 5 cards
local function browCard(i, title)
	local c = card(0.212 + (i-1) * 0.116, 0.768, 0.11, 0.225)
	cardTitle(c, title, nil)
	return body(c, 30)
end

local v1 = browCard(1, "Visuals")
toggleRow(v1, "Full Bright", true, "Full Bright")
toggleRow(v1, "No Fog", true, "No Fog")
toggleRow(v1, "Better Shadows", true, "Better Shadows")
toggleRow(v1, "Color Correction", true, "Color Correction")
toggleRow(v1, "Remove Grass", false, "Remove Grass")
toggleRow(v1, "FPS Boost", true, "FPS Boost")

local v2 = browCard(2, "Movement")
toggleRow(v2, "Speed Boost", true, "Speed Boost")
sliderRow(v2, "Speed", 100, 300, function(v) return tostring(v) end)
toggleRow(v2, "Auto Run", true, "Auto Run")
toggleRow(v2, "Bunny Hop", true, "Bunny Hop")
toggleRow(v2, "Slide", true, "Slide")
toggleRow(v2, "Wall Climb", false, "Wall Climb")

local v3 = browCard(3, "World")
toggleRow(v3, "Item ESP", true, "Item ESP")
toggleRow(v3, "Auto Collect", false, "Auto Collect")
toggleRow(v3, "Chest ESP", true, "Chest ESP")
toggleRow(v3, "Auto Open", false, "Auto Open")
sliderRow(v3, "Interact Range", 10, 100, function(v) return tostring(v) end)

local v4 = browCard(4, "Custom Scripts")
bigBtn(v4, "Run Example Script 1", function() log("Loaded Example Script 1") end, 24)
bigBtn(v4, "Run Example Script 2", function() log("Loaded Example Script 2") end, 24)
bigBtn(v4, "Free Scripts", function() log("Loaded Free Scripts") end, 24)
bigBtn(v4, "Open Script Hub", function() log("Script hub opened") end, 24)

local v5 = browCard(5, "Logs")
logFrame = mk("ScrollingFrame", {Size = UDim2.new(1, -8, 1, -44), BackgroundColor3 = Color3.fromRGB(8,5,22), BorderSizePixel = 0, ScrollBarThickness = 3, CanvasSize = UDim2.new(0, 0, 0, 0), LayoutOrder = #v5:GetChildren()}, v5)
corner(logFrame, 6)
logText = mk("TextLabel", {Size = UDim2.new(1, -8, 0, 0), BackgroundTransparency = 1, Font = Enum.Font.Code, Text = "", TextSize = 10, TextColor3 = Color3.fromRGB(74,222,128), TextXAlignment = Enum.TextXAlignment.Left, TextYAlignment = Enum.TextYAlignment.Top, AutomaticSize = Enum.AutomaticSize.Y}, logFrame)
bigBtn(v5, "Clear Logs", function() logText.Text = "" logFrame.CanvasSize = UDim2.new(0, 0, 0, 0) end, 24)

-- ===================== RIGHT COLUMN =====================
local thCard = card(0.782, 0.004, 0.212, 0.42)
cardTitle(thCard, "THEME SELECTOR", "Switch between amazing themes!")
local thBtns = {}
local themeNames = {"darkneon", "matrix", "ocean", "cyberpunk", "sunset", "minimal"}
for i, key in ipairs(themeNames) do
	local b = mk("TextButton", {Position = UDim2.new(0, 8 + ((i-1) % 2) * 96, 0, 40 + math.floor((i-1) / 2) * 56), Size = UDim2.new(0, 90, 0, 50), BackgroundColor3 = Theme[key].acc, Font = Enum.Font.GothamBold, Text = key, TextSize = 10, TextColor3 = Color3.new(1,1,1), BorderSizePixel = 0}, thCard)
	corner(b, 8)
	local sel = mk("Frame", {Size = UDim2.new(1, 0, 1, 0), BackgroundTransparency = 1, Visible = (key == cur)}, b)
	mk("UIStroke", {Color = Color3.new(1,1,1), Thickness = 2}, sel)
	thBtns[#thBtns+1] = {key = key, sel = sel}
	b.MouseButton1Click:Connect(function()
		cur = key
		for _, tb in ipairs(thBtns) do tb.sel.Visible = (tb.key == cur) end
		log("Theme selected: " .. key)
		beep()
	end)
end
local applyBtn = mk("TextButton", {Position = UDim2.new(0, 8, 1, -44), Size = UDim2.new(1, -56, 0, 32), BackgroundColor3 = T().acc, Font = Enum.Font.GothamBold, Text = "APPLY THEME", TextSize = 12, TextColor3 = Color3.new(1,1,1), AutoButtonColor = true, BorderSizePixel = 0}, thCard)
corner(applyBtn, 8)
tag(accFrames, applyBtn)
applyBtn.MouseButton1Click:Connect(function()
	recolor()
	log("Theme applied: " .. cur)
	beep()
end)
mk("TextButton", {Position = UDim2.new(1, -44, 1, -44), Size = UDim2.new(0, 32, 0, 32), BackgroundColor3 = T().panel, Font = Enum.Font.GothamBold, Text = "S", TextSize = 12, TextColor3 = Color3.fromRGB(139,127,199), BorderSizePixel = 0}, thCard).MouseButton1Click:Connect(function() beep() end)

-- footer --------------------------------------------------------------
local foot = mk("Frame", {Position = UDim2.new(0, 0, 0.955, 0), Size = UDim2.new(1, 0, 0, 0.045), BackgroundColor3 = T().bg, BackgroundTransparency = 0.04, BorderSizePixel = 0}, base)
tag(bgFrames, foot)
mk("TextLabel", {BackgroundTransparency = 1, Size = UDim2.new(1, 0, 1, 0), Font = Enum.Font.GothamBold, Text = "AIM ASSIST V18.0  |  BUILT FOR TRUE PLAYERS", TextSize = 10, TextColor3 = Color3.fromRGB(109,95,176)}, foot)
local soundBtn = mk("TextButton", {Position = UDim2.new(1, -150, 0.5, -11), Size = UDim2.new(0, 140, 0, 22), BackgroundColor3 = T().panel, Font = Enum.Font.GothamBold, Text = "UI Sound: ON", TextSize = 10, TextColor3 = Color3.fromRGB(216,210,247), BorderSizePixel = 0}, foot)
corner(soundBtn, 6)
tag(panelFrames, soundBtn)
soundBtn.MouseButton1Click:Connect(function()
	uiSoundOn = not uiSoundOn
	soundBtn.Text = "UI Sound: " .. (uiSoundOn and "ON" or "OFF")
	beep()
end)

-- click sound pill ----------------------------------------------------
local pill = mk("Frame", {Position = UDim2.new(0.5, -140, 1, -34), Size = UDim2.new(0, 280, 0, 26), BackgroundColor3 = Color3.fromRGB(13,8,34), BorderSizePixel = 0}, base)
corner(pill, 13)
stroke(pill)
local pillBtn = mk("TextButton", {Position = UDim2.new(0, 8, 0.5, -9), Size = UDim2.new(0, 110, 0, 18), BackgroundColor3 = Color3.fromRGB(11,6,36), Font = Enum.Font.GothamBold, Text = "Click Sound: ON", TextSize = 9, TextColor3 = Color3.fromRGB(216,210,247), BorderSizePixel = 0}, pill)
corner(pillBtn, 9)
pillBtn.MouseButton1Click:Connect(function()
	clickOn = not clickOn
	pillBtn.Text = "Click Sound: " .. (clickOn and "ON" or "OFF")
	beep()
end)

-- recolor -------------------------------------------------------------
local function recolor()
	for _, s in ipairs(lineStrokes) do s.Color = T().line end
	for _, f in ipairs(bgFrames) do f.BackgroundColor3 = T().bg end
	for _, f in ipairs(panelFrames) do f.BackgroundColor3 = T().panel end
	for _, f in ipairs(accFrames) do f.BackgroundColor3 = T().acc end
	for _, l in ipairs(accTexts) do l.TextColor3 = T().acc end
	for _, l in ipairs(cyTexts) do l.TextColor3 = T().cy end
	for _, t in ipairs(toggles) do setKnob(t) end
end

log("Aimbot enabled")
log("ESP enabled")
log("Auto Parry enabled")
log("Speed Boost enabled")
log("AIM ASSIST V18.0 loaded - interface ready")
