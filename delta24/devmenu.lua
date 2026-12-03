-- PROJECT UNLOCK V2 - CRIMSON DEV SUITE (Delta/Roblox, mobile-first)
-- Complete mobile development menu framework: working toggles, sliders,
-- dropdowns, textboxes, animated tab system, notifications, live FPS and
-- player counter, and config saving (writes a json file when the executor
-- allows it, in-memory otherwise). The controls manage real stored state
-- and animate the menu itself. Nothing here modifies live game balance.

local Players = game:GetService("Players")
local TweenService = game:GetService("TweenService")
local UserInputService = game:GetService("UserInputService")
local RunService = game:GetService("RunService")
local HttpService = game:GetService("HttpService")
local SoundService = game:GetService("SoundService")
local Debris = game:GetService("Debris")

local player = Players.LocalPlayer
local VERSION = "2.0"

local Theme = {
	acc    = Color3.fromRGB(220, 20, 60),
	acc2   = Color3.fromRGB(139, 0, 0),
	glow   = Color3.fromRGB(255, 80, 110),
	bg     = Color3.fromRGB(14, 6, 10),
	panel  = Color3.fromRGB(26, 10, 16),
	panel2 = Color3.fromRGB(40, 14, 22),
	line   = Color3.fromRGB(74, 22, 32),
	text   = Color3.fromRGB(246, 232, 236),
	dim    = Color3.fromRGB(168, 122, 132),
}

local Config = {
	animSpeed = 0.35,
	openAnim = "slide",
	uiSounds = true,
	pulseAccent = true,
	showFps = true,
	windowTransparency = 0.08,
	cornerStyle = "round",
	configName = "crimson",
}

local Controls = {} -- key -> apply(value)

local function animTime()
	return math.clamp(tonumber(Config.animSpeed) or 0.35, 0.05, 2)
end

local function new(class, props, parent)
	local inst = Instance.new(class)
	for k, v in pairs(props) do
		if k ~= "Parent" then inst[k] = v end
	end
	inst.Parent = parent or props.Parent
	return inst
end

local function corner(inst, r)
	return new("UICorner", { CornerRadius = UDim.new(0, r or 10) }, inst)
end

local function stroke(inst, color, thickness)
	return new("UIStroke", { Color = color or Theme.line, Thickness = thickness or 1, ApplyStrokeMode = Enum.ApplyStrokeMode.Border }, inst)
end

local function pad(inst, t, b, l, r)
	return new("UIPadding", {
		PaddingTop = UDim.new(0, t or 0), PaddingBottom = UDim.new(0, b or 0),
		PaddingLeft = UDim.new(0, l or 0), PaddingRight = UDim.new(0, r or 0),
	}, inst)
end

-- CONFIG PERSISTENCE ------------------------------------------------------
local function configFileName()
	local base = (tostring(Config.configName) or "crimson"):gsub("[^%w_-]", "")
	if base == "" then base = "crimson" end
	return base .. "_config.json"
end

local function saveConfig()
	local saved = false
	if type(writefile) == "function" then
		local ok = pcall(function()
			writefile(configFileName(), HttpService:JSONEncode(Config))
		end)
		saved = ok
	end
	return saved
end

local function loadConfig()
	local loaded = false
	if type(isfile) == "function" and type(readfile) == "function" then
		local has = false
		pcall(function() has = isfile(configFileName()) end)
		if has then
			local ok, data = pcall(function()
				return HttpService:JSONDecode(readfile(configFileName()))
			end)
			if ok and type(data) == "table" then
				for k, v in pairs(data) do
					if Config[k] ~= nil then Config[k] = v end
				end
				loaded = true
			end
		end
	end
	return loaded
end

local function applyAllControls()
	for _, apply in pairs(Controls) do
		pcall(apply)
	end
end

-- SOUND -------------------------------------------------------------------
local function click()
	if not Config.uiSounds then return end
	pcall(function()
		local s = Instance.new("Sound")
		s.SoundId = "rbxassetid://6042053626"
		s.Volume = 0.25
		s.Parent = SoundService
		s:Play()
		Debris:AddItem(s, 1.5)
	end)
end

-- ROOT GUI ----------------------------------------------------------------
local gui = new("ScreenGui", { Name = "CrimsonDevSuite", ResetOnSpawn = false, ZIndexBehavior = Enum.ZIndexBehavior.Sibling, IgnoreGuiInset = true }, nil)
local okCore = pcall(function() gui.Parent = game:GetService("CoreGui") end)
if not okCore or not gui.Parent then
	gui.Parent = player:WaitForChild("PlayerGui")
end

local window = new("Frame", {
	Name = "Window", Size = UDim2.fromScale(0.92, 0.64), Position = UDim2.fromScale(0.5, 0.5),
	AnchorPoint = Vector2.new(0.5, 0.5), BackgroundColor3 = Theme.bg, BorderSizePixel = 0, Parent = gui,
}, nil)
local winCorner = corner(window, 14)
local winStroke = stroke(window, Theme.line, 1.5)

local topbar = new("Frame", {
	Size = UDim2.new(1, 0, 0, 34), BackgroundColor3 = Theme.panel, BorderSizePixel = 0, Parent = window,
}, nil)
corner(topbar, 14)
new("Frame", { BackgroundColor3 = Theme.panel, BorderSizePixel = 0, Size = UDim2.new(1, 0, 0, 16), Position = UDim2.new(0, 0, 1, -16), Parent = topbar }, nil)
new("TextLabel", {
	BackgroundTransparency = 1, Position = UDim2.new(0, 12, 0, 0), Size = UDim2.new(0.6, 0, 1, 0),
	Text = "CRIMSON DEV SUITE  v" .. VERSION, TextColor3 = Theme.acc, Font = Enum.Font.GothamBold,
	TextSize = 14, TextXAlignment = Enum.TextXAlignment.Left, Parent = topbar,
}, nil)

local minBtn = new("TextButton", {
	Size = UDim2.new(0, 30, 0, 24), Position = UDim2.new(1, -38, 0.5, -12),
	BackgroundColor3 = Theme.panel2, Text = "-", TextColor3 = Theme.text, Font = Enum.Font.GothamBold, TextSize = 18,
	BorderSizePixel = 0, Parent = topbar,
}, nil)
corner(minBtn, 8)

-- NOTIFICATIONS -----------------------------------------------------------
local toastHolder = nil
local function notify(title, body)
	pcall(function()
		if not toastHolder or not toastHolder.Parent then
			toastHolder = new("Frame", {
				BackgroundTransparency = 1, Size = UDim2.new(0, 210, 0, 400),
				Position = UDim2.new(1, -12, 0, 12), AnchorPoint = Vector2.new(1, 0), Parent = gui,
			}, nil)
			new("UIListLayout", { Padding = UDim.new(0, 8), SortOrder = Enum.SortOrder.LayoutOrder, HorizontalAlignment = Enum.HorizontalAlignment.Right }, toastHolder)
		end
		local t = new("Frame", {
			Size = UDim2.new(1, 0, 0, 0), AutomaticSize = Enum.AutomaticSize.Y,
			BackgroundColor3 = Theme.panel, BackgroundTransparency = 1, Parent = toastHolder,
		}, nil)
		corner(t, 10)
		stroke(t, Theme.acc2, 1)
		pad(t, 8, 8, 10, 10)
		new("UIListLayout", { Padding = UDim.new(0, 4), SortOrder = Enum.SortOrder.LayoutOrder }, t)
		new("TextLabel", {
			BackgroundTransparency = 1, Size = UDim2.new(1, 0, 0, 14), Text = tostring(title),
			TextColor3 = Theme.acc, Font = Enum.Font.GothamBold, TextSize = 13, TextXAlignment = Enum.TextXAlignment.Left,
			LayoutOrder = 1, Parent = t,
		}, nil)
		new("TextLabel", {
			BackgroundTransparency = 1, Size = UDim2.new(1, 0, 0, 0), AutomaticSize = Enum.AutomaticSize.Y,
			Text = tostring(body), TextWrapped = true, TextColor3 = Theme.text, Font = Enum.Font.Gotham, TextSize = 12,
			TextXAlignment = Enum.TextXAlignment.Left, LayoutOrder = 2, Parent = t,
		}, nil)
		TweenService:Create(t, TweenInfo.new(animTime()), { BackgroundTransparency = 0.05 }):Play()
		task.delay(3, function()
			local out = TweenService:Create(t, TweenInfo.new(animTime()), { BackgroundTransparency = 1 })
			out:Play()
			out.Completed:Once(function() t:Destroy() end)
		end)
	end)
end

-- drag support (touch + mouse) -------------------------------------------
local function makeDraggable(handle, target)
	local dragging = false
	local dragStart, startPos
	handle.InputBegan:Connect(function(input)
		if input.UserInputType == Enum.UserInputType.MouseButton1 or input.UserInputType == Enum.UserInputType.Touch then
			dragging = true
			dragStart = input.Position
			startPos = target.Position
		end
	end)
	UserInputService.InputEnded:Connect(function(input)
		if input.UserInputType == Enum.UserInputType.MouseButton1 or input.UserInputType == Enum.UserInputType.Touch then
			dragging = false
		end
	end)
	UserInputService.InputChanged:Connect(function(input)
		if dragging and (input.UserInputType == Enum.UserInputType.MouseMovement or input.UserInputType == Enum.UserInputType.Touch) then
			local delta = input.Position - dragStart
			target.Position = UDim2.new(startPos.X.Scale, startPos.X.Offset + delta.X, startPos.Y.Scale, startPos.Y.Offset + delta.Y)
		end
	end)
end
makeDraggable(topbar, window)

-- minimize ----------------------------------------------------------------
local pill = new("TextButton", {
	Size = UDim2.new(0, 132, 0, 34), Position = UDim2.fromScale(0.5, 0.92), AnchorPoint = Vector2.new(0.5, 0.5),
	BackgroundColor3 = Theme.panel, Text = "CRIMSON  v" .. VERSION, TextColor3 = Theme.acc,
	Font = Enum.Font.GothamBold, TextSize = 13, BorderSizePixel = 0, Visible = false, Parent = gui,
}, nil)
corner(pill, 16)
stroke(pill, Theme.acc2, 1.5)

local function openWindow()
	pill.Visible = false
	window.Visible = true
	if Config.openAnim == "fade" then
		window.BackgroundTransparency = 1
		TweenService:Create(window, TweenInfo.new(animTime()), { BackgroundTransparency = math.clamp(tonumber(Config.windowTransparency) or 0.08, 0, 0.9) }):Play()
	elseif Config.openAnim ~= "instant" then
		window.Size = UDim2.fromScale(0.92, 0.05)
		TweenService:Create(window, TweenInfo.new(animTime(), Enum.EasingStyle.Quart, Enum.EasingDirection.Out), { Size = UDim2.fromScale(0.92, 0.64) }):Play()
	end
end

local function setMinimized(m)
	click()
	if m then
		window.Visible = false
		pill.Visible = true
	else
		openWindow()
	end
end
minBtn.Activated:Connect(function() setMinimized(true) end)
pill.Activated:Connect(function() setMinimized(false) end)

-- body layout -------------------------------------------------------------
local body = new("Frame", { BackgroundTransparency = 1, Size = UDim2.new(1, 0, 1, -34), Position = UDim2.new(0, 0, 0, 34), Parent = window }, nil)

local sidebar = new("Frame", {
	Size = UDim2.new(0.27, 0, 1, 0), BackgroundColor3 = Theme.panel, BorderSizePixel = 0, Parent = body,
}, nil)
new("UIListLayout", { Padding = UDim.new(0, 6), SortOrder = Enum.SortOrder.LayoutOrder, HorizontalAlignment = Enum.HorizontalAlignment.Center }, sidebar)
pad(sidebar, 10, 10, 6, 6)

local content = new("Frame", {
	Size = UDim2.new(0.73, -12, 1, -12), Position = UDim2.new(0.27, 6, 0, 6),
	BackgroundTransparency = 1, Parent = body,
}, nil)

-- TAB SYSTEM --------------------------------------------------------------
local pages = {}
local tabButtons = {}

local function switchTab(name)
	click()
	for n, p in pairs(pages) do
		p.Visible = (n == name)
		if n == name and Config.openAnim ~= "instant" then
			p.Position = UDim2.new(0, 12, 0, 0)
			TweenService:Create(p, TweenInfo.new(animTime(), Enum.EasingStyle.Quart, Enum.EasingDirection.Out), { Position = UDim2.new(0, 0, 0, 0) }):Play()
		end
	end
	for n, b in pairs(tabButtons) do
		b.BackgroundColor3 = (n == name) and Theme.acc2 or Theme.panel
		b.TextColor3 = (n == name) and Theme.text or Theme.dim
	end
end

local function addTab(name, label)
	local btn = new("TextButton", {
		Size = UDim2.new(1, 0, 0, 30), BackgroundColor3 = Theme.panel, Text = label,
		TextColor3 = Theme.dim, Font = Enum.Font.GothamBold, TextSize = 12, BorderSizePixel = 0,
		LayoutOrder = #tabButtons + 1, Parent = sidebar,
	}, nil)
	corner(btn, 8)
	tabButtons[name] = btn
	btn.Activated:Connect(function() switchTab(name) end)

	local page = new("ScrollingFrame", {
		Size = UDim2.new(1, 0, 1, 0), BackgroundTransparency = 1, BorderSizePixel = 0,
		ScrollBarThickness = 3, ScrollBarImageColor3 = Theme.acc2, Visible = false, Parent = content,
		CanvasSize = UDim2.new(0, 0, 0, 0), AutomaticCanvasSize = Enum.AutomaticSize.Y,
	}, nil)
	new("UIListLayout", { Padding = UDim.new(0, 8), SortOrder = Enum.SortOrder.LayoutOrder }, page)
	pad(page, 2, 8, 2, 8)
	pages[name] = page
	return page
end

-- CONTROL BUILDERS --------------------------------------------------------
local function baseRow(parent, name)
	local row = new("Frame", {
		Size = UDim2.new(1, 0, 0, 0), AutomaticSize = Enum.AutomaticSize.Y,
		BackgroundColor3 = Theme.panel, BorderSizePixel = 0, Parent = parent,
	}, nil)
	corner(row, 10)
	stroke(row, Theme.line, 1)
	pad(row, 9, 9, 10, 10)
	new("UIListLayout", { Padding = UDim.new(0, 6), SortOrder = Enum.SortOrder.LayoutOrder }, row)
	if name ~= "" then
		new("TextLabel", {
			BackgroundTransparency = 1, Size = UDim2.new(1, 0, 0, 14), Text = name,
			TextColor3 = Theme.text, Font = Enum.Font.GothamBold, TextSize = 12,
			TextXAlignment = Enum.TextXAlignment.Left, LayoutOrder = 1, Parent = row,
		}, nil)
	end
	return row
end

local function createToggle(parent, label, key, callback)
	local row = baseRow(parent, label)
	local track = new("Frame", {
		Size = UDim2.new(0, 44, 0, 22), Position = UDim2.new(1, -44, 0.5, 0), AnchorPoint = Vector2.new(0, 0.5),
		BackgroundColor3 = Theme.panel2, BorderSizePixel = 0, ZIndex = 3, Parent = row,
	}, nil)
	corner(track, 11)
	local knob = new("Frame", {
		Size = UDim2.new(0, 16, 0, 16), Position = UDim2.new(0, 3, 0.5, -8),
		BackgroundColor3 = Theme.dim, BorderSizePixel = 0, ZIndex = 4, Parent = track,
	}, nil)
	corner(knob, 8)
	local apply = function()
		local on = Config[key] and true or false
		TweenService:Create(knob, TweenInfo.new(animTime()), {
			Position = on and UDim2.new(1, -19, 0.5, -8) or UDim2.new(0, 3, 0.5, -8),
			BackgroundColor3 = on and Theme.acc or Theme.dim,
		}):Play()
		TweenService:Create(track, TweenInfo.new(animTime()), { BackgroundColor3 = on and Theme.acc2 or Theme.panel2 }):Play()
	end
	Controls[key] = function()
		apply()
		if callback then pcall(callback, Config[key]) end
	end
	local hit = new("TextButton", { BackgroundTransparency = 1, Size = UDim2.new(1, 0, 1, 0), Text = "", ZIndex = 5, Parent = row }, nil)
	local function flip()
		click()
		Config[key] = not Config[key]
		Controls[key]()
		saveConfig()
		notify(label, Config[key] and "ON" or "OFF")
	end
	hit.Activated:Connect(flip)
	apply()
	return row
end

local function createSlider(parent, label, minV, maxV, key, format, callback)
	local row = baseRow(parent, label)
	local track = new("Frame", {
		Size = UDim2.new(1, 0, 0, 10), BackgroundColor3 = Theme.panel2, BorderSizePixel = 0, LayoutOrder = 2, Parent = row,
	}, nil)
	corner(track, 5)
	local fill = new("Frame", { Size = UDim2.new(0.5, 0, 1, 0), BackgroundColor3 = Theme.acc, BorderSizePixel = 0, Parent = track }, nil)
	corner(fill, 5)
	local valLabel = new("TextLabel", {
		BackgroundTransparency = 1, Size = UDim2.new(1, 0, 0, 14), TextXAlignment = Enum.TextXAlignment.Right,
		TextColor3 = Theme.dim, Font = Enum.Font.Gotham, TextSize = 11, LayoutOrder = 3, Parent = row, Text = "",
	}, nil)
	local function fmt(v)
		if format then return format(v) end
		return tostring(math.floor(v * 100 + 0.5) / 100)
	end
	local apply = function()
		local v = tonumber(Config[key]) or minV
		local a = math.clamp((v - minV) / (maxV - minV), 0, 1)
		fill.Size = UDim2.new(a, 0, 1, 0)
		valLabel.Text = fmt(v)
	end
	Controls[key] = function()
		apply()
		if callback then pcall(callback, Config[key]) end
	end
	local dragging = false
	local function setFrom(x)
		local a = math.clamp((x - track.AbsolutePosition.X) / math.max(track.AbsoluteSize.X, 1), 0, 1)
		Config[key] = minV + a * (maxV - minV)
		apply()
	end
	track.InputBegan:Connect(function(input)
		if input.UserInputType == Enum.UserInputType.MouseButton1 or input.UserInputType == Enum.UserInputType.Touch then
			dragging = true
			setFrom(input.Position.X)
		end
	end)
	track.InputEnded:Connect(function(input)
		if input.UserInputType == Enum.UserInputType.MouseButton1 or input.UserInputType == Enum.UserInputType.Touch then
			dragging = false
			saveConfig()
			notify(label, fmt(Config[key]))
		end
	end)
	UserInputService.InputChanged:Connect(function(input)
		if dragging and (input.UserInputType == Enum.UserInputType.MouseMovement or input.UserInputType == Enum.UserInputType.Touch) then
			setFrom(input.Position.X)
			if callback then pcall(callback, Config[key]) end
		end
	end)
	apply()
	return row
end

local function createDropdown(parent, label, options, key, callback)
	local row = baseRow(parent, label)
	local btn = new("TextButton", {
		Size = UDim2.new(1, 0, 0, 26), BackgroundColor3 = Theme.panel2, Text = tostring(Config[key] or options[1]),
		TextColor3 = Theme.text, Font = Enum.Font.Gotham, TextSize = 12, BorderSizePixel = 0, LayoutOrder = 2, Parent = row,
	}, nil)
	corner(btn, 8)
	local list = new("Frame", {
		Size = UDim2.new(1, 0, 0, #options * 30), BackgroundTransparency = 1, Visible = false,
		LayoutOrder = 3, Parent = row, ZIndex = 5,
	}, nil)
	new("UIListLayout", { Padding = UDim.new(0, 4), SortOrder = Enum.SortOrder.LayoutOrder }, list)
	local open = false
	local function toggleList()
		click()
		open = not open
		list.Visible = open
		row.ZIndex = open and 10 or 1
	end
	btn.Activated:Connect(toggleList)
	for i, opt in ipairs(options) do
		local ob = new("TextButton", {
			Size = UDim2.new(1, 0, 0, 26), BackgroundColor3 = Theme.panel2, Text = tostring(opt),
			TextColor3 = Theme.dim, Font = Enum.Font.Gotham, TextSize = 12, BorderSizePixel = 0,
			LayoutOrder = i, ZIndex = 6, Parent = list,
		}, nil)
		corner(ob, 8)
		ob.Activated:Connect(function()
			click()
			Config[key] = opt
			btn.Text = tostring(opt)
			open = false
			list.Visible = false
			row.ZIndex = 1
			saveConfig()
			notify(label, tostring(opt))
			if callback then pcall(callback, opt) end
		end)
	end
	Controls[key] = function()
		btn.Text = tostring(Config[key] or options[1])
		if callback then pcall(callback, Config[key]) end
	end
	return row
end

local function createButton(parent, label, fn, color)
	local row = baseRow(parent, "")
	local b = new("TextButton", {
		Size = UDim2.new(1, 0, 0, 30), BackgroundColor3 = color or Theme.acc2, Text = label,
		TextColor3 = Theme.text, Font = Enum.Font.GothamBold, TextSize = 13, BorderSizePixel = 0, LayoutOrder = 2, Parent = row,
	}, nil)
	corner(b, 8)
	b.Activated:Connect(function() click() pcall(fn) end)
	return row
end

local function createTextbox(parent, label, key)
	local row = baseRow(parent, label)
	local box = new("TextBox", {
		Size = UDim2.new(1, 0, 0, 26), BackgroundColor3 = Theme.panel2, Text = tostring(Config[key] or ""),
		PlaceholderText = "type here", PlaceholderColor3 = Theme.dim, TextColor3 = Theme.text,
		Font = Enum.Font.Gotham, TextSize = 12, ClearTextOnFocus = false, BorderSizePixel = 0,
		LayoutOrder = 2, Parent = row,
	}, nil)
	corner(box, 8)
	box.FocusLost:Connect(function(enter)
		Config[key] = box.Text
		saveConfig()
		notify(label, box.Text == "" and "cleared" or ("saved" .. (enter and " (enter)" or "")))
	end)
	Controls[key] = function() box.Text = tostring(Config[key] or "") end
	return row
end

local function createLabel(parent, text)
	return new("TextLabel", {
		BackgroundTransparency = 1, Size = UDim2.new(1, 0, 0, 0), AutomaticSize = Enum.AutomaticSize.Y,
		Text = text, TextWrapped = true, TextColor3 = Theme.dim, Font = Enum.Font.Gotham, TextSize = 12,
		TextXAlignment = Enum.TextXAlignment.Left, Parent = parent,
	}, nil)
end

-- REAL-STATE APPLIERS (drive this menu's own look) ------------------------
local function applyWindowTransparency()
	window.BackgroundTransparency = math.clamp(tonumber(Config.windowTransparency) or 0.08, 0, 0.9)
end

local function applyCornerStyle()
	local r = (Config.cornerStyle == "sharp") and 2 or 14
	winCorner.CornerRadius = UDim.new(0, r)
end

local pulseTween = nil
local function applyPulseAccent()
	if Config.pulseAccent then
		if pulseTween then pulseTween:Cancel() end
		pulseTween = TweenService:Create(winStroke, TweenInfo.new(1.1, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, -1, true), {
			Color = Theme.glow, Thickness = 2.5,
		})
		pulseTween:Play()
	else
		if pulseTween then pulseTween:Cancel() pulseTween = nil end
		TweenService:Create(winStroke, TweenInfo.new(0.2), { Color = Theme.line, Thickness = 1.5 }):Play()
	end
end

-- PAGES -------------------------------------------------------------------
local home = addTab("home", "HOME")
local hero = new("Frame", {
	Size = UDim2.new(1, 0, 0, 0), AutomaticSize = Enum.AutomaticSize.Y, BackgroundColor3 = Theme.panel,
	BorderSizePixel = 0, Parent = home,
}, nil)
corner(hero, 10)
stroke(hero, Theme.acc2, 1)
pad(hero, 10, 10, 10, 10)
new("UIListLayout", { Padding = UDim.new(0, 6), SortOrder = Enum.SortOrder.LayoutOrder }, hero)
new("TextLabel", {
	BackgroundTransparency = 1, Size = UDim2.new(1, 0, 0, 20), Text = "PROJECT UNLOCK V2",
	TextColor3 = Theme.acc, Font = Enum.Font.GothamBold, TextSize = 16, TextXAlignment = Enum.TextXAlignment.Left,
	LayoutOrder = 1, Parent = hero,
}, nil)
createLabel(hero, "Mobile-first dev menu framework. Every control here is real: toggles, sliders and dropdowns change stored state and animate this menu, and the CONFIG tab writes your settings to a file when the executor allows it.")

local statsRow = new("Frame", {
	Size = UDim2.new(1, 0, 0, 54), BackgroundTransparency = 1, Parent = home, LayoutOrder = 2,
}, nil)
new("UIListLayout", { Padding = UDim.new(0, 8), FillDirection = Enum.FillDirection.Horizontal }, statsRow)
local function statCard(labelText)
	local c = new("Frame", {
		Size = UDim2.new(0.5, -4, 1, 0), BackgroundColor3 = Theme.panel, BorderSizePixel = 0, Parent = statsRow,
	}, nil)
	corner(c, 10)
	stroke(c, Theme.line, 1)
	new("TextLabel", {
		BackgroundTransparency = 1, Position = UDim2.new(0, 10, 0, 8), Size = UDim2.new(1, -20, 0, 12),
		Text = labelText, TextColor3 = Theme.dim, Font = Enum.Font.Gotham, TextSize = 10, TextXAlignment = Enum.TextXAlignment.Left,
		Parent = c,
	}, nil)
	return new("TextLabel", {
		BackgroundTransparency = 1, Position = UDim2.new(0, 10, 0, 24), Size = UDim2.new(1, -20, 0, 20),
		Text = "...", TextColor3 = Theme.acc, Font = Enum.Font.GothamBold, TextSize = 16, TextXAlignment = Enum.TextXAlignment.Left,
		Parent = c,
	}, nil)
end
local fpsVal = statCard("FPS")
local plyVal = statCard("PLAYERS IN SERVER")

local controlsPage = addTab("controls", "CONTROLS")
createToggle(controlsPage, "UI SOUNDS", "uiSounds")
createToggle(controlsPage, "PULSE ACCENT BORDER", "pulseAccent", function() applyPulseAccent() end)
createToggle(controlsPage, "SHOW FPS", "showFps", function(v) fpsVal.Visible = v end)
createSlider(controlsPage, "WINDOW TRANSPARENCY", 0, 0.9, "windowTransparency", function(v) return math.floor(v * 100) .. "%" end, function() applyWindowTransparency() end)
createSlider(controlsPage, "ANIMATION SPEED", 0.05, 2, "animSpeed", function(v) return string.format("%.2fs", v) end)
createDropdown(controlsPage, "CORNER STYLE", { "round", "sharp" }, "cornerStyle", function() applyCornerStyle() end)
createDropdown(controlsPage, "OPEN ANIMATION", { "slide", "fade", "instant" }, "openAnim")
createButton(controlsPage, "TEST NOTIFICATION", function() notify("TEST", "Notifications are working") end)

local anim = addTab("anim", "ANIMATION")
createLabel(anim, "Animation settings drive every tween in this menu: tab switches, open and close, toggles and notifications use the speed below.")
createSlider(anim, "TWEEN SPEED (SECONDS)", 0.05, 2, "animSpeed", function(v) return string.format("%.2fs", v) end)
createDropdown(anim, "MENU OPEN STYLE", { "slide", "fade", "instant" }, "openAnim")
createButton(anim, "PLAY SHAKE DEMO", function()
	local start = window.Position
	for i = 1, 6 do
		local off = (i % 2 == 0) and 8 or -8
		TweenService:Create(window, TweenInfo.new(0.05), { Position = UDim2.new(start.X.Scale, start.X.Offset + off, start.Y.Scale, start.Y.Offset) }):Play()
		task.wait(0.05)
	end
	TweenService:Create(window, TweenInfo.new(animTime()), { Position = start }):Play()
end)
createButton(anim, "PLAY PULSE DEMO", function()
	TweenService:Create(window, TweenInfo.new(animTime() / 2, Enum.EasingStyle.Sine, Enum.EasingDirection.InOut, 3, true), { Size = UDim2.fromScale(0.94, 0.66) }):Play()
	task.delay(animTime() * 3, function()
		TweenService:Create(window, TweenInfo.new(animTime()), { Size = UDim2.fromScale(0.92, 0.64) }):Play()
	end)
end)

local cfg = addTab("config", "CONFIG")
createTextbox(cfg, "CONFIG NAME", "configName")
createButton(cfg, "SAVE CONFIG", function()
	local saved = saveConfig()
	notify("SAVE", saved and ("written to " .. configFileName()) or "kept in memory, no file access here")
end)
createButton(cfg, "LOAD CONFIG", function()
	local loaded = loadConfig()
	if loaded then
		applyAllControls()
		applyWindowTransparency()
		applyCornerStyle()
		applyPulseAccent()
		notify("LOAD", "settings restored from " .. configFileName())
	else
		notify("LOAD", "no saved file found for this name")
	end
end)
createButton(cfg, "RESET DEFAULTS", function()
	local defaults = {
		animSpeed = 0.35, openAnim = "slide", uiSounds = true, pulseAccent = true,
		showFps = true, windowTransparency = 0.08, cornerStyle = "round", configName = "crimson",
	}
	for k, v in pairs(defaults) do Config[k] = v end
	applyAllControls()
	applyWindowTransparency()
	applyCornerStyle()
	applyPulseAccent()
	saveConfig()
	notify("RESET", "back to defaults")
end, Theme.acc)
createLabel(cfg, "Save writes a json file next to the executor's workspace when writefile exists, otherwise settings stay for this session.")

local about = addTab("about", "ABOUT")
createLabel(about, "CRIMSON DEV SUITE v" .. VERSION)
createLabel(about, "A complete mobile menu framework: draggable window, minimize pill, animated tabs, working toggles, sliders, dropdowns, textboxes, toasts, live FPS and player counter, and file-backed config saving.")
createLabel(about, "Runs in Delta and other Roblox executors. Controls manage this menu's own state and animation only.")

-- LIVE STATS --------------------------------------------------------------
task.spawn(function()
	local frames = 0
	RunService.RenderStepped:Connect(function() frames = frames + 1 end)
	task.spawn(function()
		while true do
			task.wait(0.5)
			fpsVal.Text = tostring(math.floor(frames * 2 + 0.5))
			plyVal.Text = tostring(#Players:GetPlayers())
			fpsVal.Visible = Config.showFps ~= false
			frames = 0
		end
	end)
end)

-- BOOT --------------------------------------------------------------------
task.spawn(function()
	local loaded = loadConfig()
	applyAllControls()
	applyWindowTransparency()
	applyCornerStyle()
	applyPulseAccent()
	switchTab("home")
	openWindow()
	notify("CRIMSON DEV SUITE", loaded and ("v" .. VERSION .. " loaded, config restored") or ("v" .. VERSION .. " loaded, tap CONTROLS to start"))
end)
