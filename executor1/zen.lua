--[[
	TREVOR ZEN v1.0
	Real anti-recoil for Operation One (Roblox), built for Delta on mobile.
	by Fo for Trevor, Dec 6 2026.

	Engine A (HOOK): hooks TweenInfo.new and scales the recoil tween that
	Operation One builds inside its recoil_function. This is the same
	engine the community's working no-recoil scripts use. Scale 0 = recoil gone.
	Engine B (CAMERA): a render-step watcher that cancels the sudden
	upward camera kick each shot. Needs no input detection, mobile friendly,
	works even when the executor cannot hook.
	AUTO: installs A when the executor supports it and runs B on top as
	the safety net for any kick that still gets through.

	GUI: draggable panel, ON/OFF, MODE (AUTO/HOOK/CAMERA), strength.
	Re-run safe: the old loop unbinds, the hook installs once.
]]

local Players = game:GetService("Players")
local RunService = game:GetService("RunService")
local UIS = game:GetService("UserInputService")

local LP = Players.LocalPlayer

-- persisted settings so re-running never double-installs
local genv = (getgenv and getgenv()) or _G
local S = genv.TREVOR_ZEN
if not S then
	S = {}
	genv.TREVOR_ZEN = S
end

S.Version = "1.0"
S.Enabled = (S.Enabled ~= false)
S.Strength = S.Strength or 100
S.ScaleX = (S.ScaleX ~= nil) and S.ScaleX or 0
S.ScaleY = (S.ScaleY ~= nil) and S.ScaleY or 0
S.Mode = S.Mode or "AUTO"
S.JumpDeg = S.JumpDeg or 0.45
S.YawGuard = S.YawGuard or 3
S.MaxCancel = S.MaxCancel or 6

local logLines = {}
local function log(msg)
	local line = os.date("%H:%M:%S") .. " " .. tostring(msg)
	table.insert(logLines, line)
	if #logLines > 40 then table.remove(logLines, 1) end
	print("[TREVOR ZEN] " .. tostring(msg))
end

-- clean up any old run
pcall(function() RunService:UnbindFromRenderStep("TrevorZenDamper") end)
if S.ui then pcall(function() S.ui:Destroy() end) S.ui = nil end

-- ============ ENGINE A: hook the recoil tween ============
S.hookInstalled = S.hookInstalled or false
local function engineA()
	if S.hookInstalled then
		log("engine A already installed, reusing")
		return true
	end
	if not (hookfunction and clonefunction and newcclosure and getstack and setstack and debug and debug.info) then
		log("engine A not possible on this executor, camera engine covers it")
		return false
	end
	local ok, err = pcall(function()
		local old = clonefunction(TweenInfo.new)
		hookfunction(TweenInfo.new, newcclosure(function(...)
			if debug.info(3, "n") == "recoil_function" then
				pcall(function()
					setstack(3, 5, getstack(3, 5) * S.ScaleX)
					setstack(3, 6, getstack(3, 6) * S.ScaleY)
				end)
			end
			return old(...)
		end))
	end)
	if ok then
		S.hookInstalled = true
		log("engine A live: recoil_function tweens scaled to " .. tostring(S.ScaleX) .. "/" .. tostring(S.ScaleY))
		return true
	end
	log("engine A failed to install: " .. tostring(err))
	return false
end

-- ============ ENGINE B: camera kick damper ============
local camState = { pitch = nil, yaw = nil }
local function engineB()
	RunService:BindToRenderStep("TrevorZenDamper", Enum.RenderPriority.Camera.Value + 1, function()
		if not S.Enabled or S.Mode == "HOOK" then
			camState.pitch, camState.yaw = nil, nil
			return
		end
		local cam = workspace.CurrentCamera
		if not cam then return end
		local ok, x, y = pcall(function()
			local a, b = cam.CFrame:ToEulerAnglesYXZ()
			return a, b
		end)
		if not ok or x == nil then return end
		if camState.pitch ~= nil then
			local dp = math.deg(x - camState.pitch)
			local dy = math.abs(math.deg(y - camState.yaw))
			if dp > S.JumpDeg and dp < 45 and dy <= S.YawGuard then
				local cancel = math.min(dp * (S.Strength / 100), S.MaxCancel)
				if cancel > 0 then
					cam.CFrame = cam.CFrame * CFrame.Angles(math.rad(-cancel), 0, 0)
					local nx, ny = cam.CFrame:ToEulerAnglesYXZ()
					camState.pitch, camState.yaw = nx, ny
					return
				end
			end
		end
		camState.pitch, camState.yaw = x, y
	end)
	log("engine B live: camera watcher at render priority camera+1")
end

-- ============ GUI ============
local function buildGUI()
	local ok, err = pcall(function()
		local sg = Instance.new("ScreenGui")
		sg.Name = "TrevorZenUI"
		sg.ResetOnSpawn = false
		sg.IgnoreGuiInset = true
		sg.DisplayOrder = 999999
		sg.Parent = LP:WaitForChild("PlayerGui", 5)
		if not sg.Parent then sg.Parent = game:GetService("CoreGui") end

		local frame = Instance.new("Frame")
		frame.Name = "Panel"
		frame.Size = UDim2.new(0, 190, 0, 210)
		frame.Position = UDim2.new(0, 16, 0, 180)
		frame.BackgroundColor3 = Color3.fromRGB(8, 8, 12)
		frame.BackgroundTransparency = 0.15
		frame.BorderSizePixel = 0
		frame.Active = true
		frame.Parent = sg

		local corner = Instance.new("UICorner")
		corner.CornerRadius = UDim.new(0, 10)
		corner.Parent = frame

		local stroke = Instance.new("UIStroke")
		stroke.Color = Color3.fromRGB(90, 220, 140)
		stroke.Thickness = 1.5
		stroke.Transparency = 0.35
		stroke.Parent = frame

		local title = Instance.new("TextLabel")
		title.Size = UDim2.new(1, 0, 0, 26)
		title.BackgroundTransparency = 1
		title.Text = "TREVOR ZEN v1.0"
		title.TextColor3 = Color3.fromRGB(120, 235, 160)
		title.Font = Enum.Font.Code
		title.TextSize = 13
		title.Parent = frame

		local status = Instance.new("TextLabel")
		status.Position = UDim2.new(0, 8, 0, 26)
		status.Size = UDim2.new(1, -16, 0, 16)
		status.BackgroundTransparency = 1
		status.TextXAlignment = Enum.TextXAlignment.Left
		status.Text = ""
		status.TextColor3 = Color3.fromRGB(160, 240, 190)
		status.Font = Enum.Font.Code
		status.TextSize = 11
		status.Parent = frame

		local function mkBtn(text, yPos, height)
			local b = Instance.new("TextButton")
			b.Size = UDim2.new(1, -16, 0, height or 30)
			b.Position = UDim2.new(0, 8, 0, yPos)
			b.BackgroundColor3 = Color3.fromRGB(22, 26, 24)
			b.Text = text
			b.TextColor3 = Color3.fromRGB(220, 255, 230)
			b.Font = Enum.Font.Code
			b.TextSize = 13
			b.BorderSizePixel = 0
			b.AutoButtonColor = true
			b.Parent = frame
			local c = Instance.new("UICorner")
			c.CornerRadius = UDim.new(0, 6)
			c.Parent = b
			return b
		end

		local toggle = mkBtn("", 50, 32)
		local modeBtn = mkBtn("MODE: AUTO", 88, 28)
		local upBtn = mkBtn("STR: 100%", 122, 26)
		local downBtn = mkBtn("STR -", 152, 26)
		local info = Instance.new("TextLabel")
		info.Position = UDim2.new(0, 8, 0, 184)
		info.Size = UDim2.new(1, -16, 0, 20)
		info.BackgroundTransparency = 1
		info.TextXAlignment = Enum.TextXAlignment.Left
		info.Text = "drag panel to move"
		info.TextColor3 = Color3.fromRGB(140, 150, 145)
		info.Font = Enum.Font.Code
		info.TextSize = 10
		info.Parent = frame

		local function refresh()
			toggle.Text = S.Enabled and "ON" or "OFF"
			toggle.BackgroundColor3 = S.Enabled and Color3.fromRGB(24, 60, 38) or Color3.fromRGB(60, 24, 24)
			modeBtn.Text = "MODE: " .. S.Mode
			upBtn.Text = "STR: " .. tostring(S.Strength) .. "%"
			local engineTxt = "B damper only"
			if S.Mode == "HOOK" then
				engineTxt = S.hookInstalled and "A hook only" or "hook unavailable"
			elseif S.Mode == "CAMERA" then
				engineTxt = "B damper only"
			else
				engineTxt = S.hookInstalled and "A hook + B damper" or "B damper only"
			end
			status.Text = "engine: " .. engineTxt
		end

		toggle.MouseButton1Click:Connect(function()
			S.Enabled = not S.Enabled
			log("toggled " .. (S.Enabled and "ON" or "OFF"))
			refresh()
		end)

		local modes = { "AUTO", "HOOK", "CAMERA" }
		modeBtn.MouseButton1Click:Connect(function()
			local i = table.find(modes, S.Mode) or 1
			S.Mode = modes[(i % #modes) + 1]
			refresh()
		end)

		upBtn.MouseButton1Click:Connect(function()
			S.Strength = math.min(100, S.Strength + 10)
			refresh()
		end)
		downBtn.MouseButton1Click:Connect(function()
			S.Strength = math.max(0, S.Strength - 10)
			refresh()
		end)

		local dragging, dragStart, startPos = false, nil, nil
		frame.InputBegan:Connect(function(input)
			if input.UserInputType == Enum.UserInputType.MouseButton1
				or input.UserInputType == Enum.UserInputType.Touch then
				dragging = true
				dragStart = input.Position
				startPos = frame.Position
			end
		end)
		UIS.InputChanged:Connect(function(input)
			if dragging and (input.UserInputType == Enum.UserInputType.MouseMovement
				or input.UserInputType == Enum.UserInputType.Touch) then
				local delta = input.Position - dragStart
				frame.Position = UDim2.new(startPos.X.Scale, startPos.X.Offset + delta.X, startPos.Y.Scale, startPos.Y.Offset + delta.Y)
			end
		end)
		UIS.InputEnded:Connect(function(input)
			if input.UserInputType == Enum.UserInputType.MouseButton1
				or input.UserInputType == Enum.UserInputType.Touch then
				dragging = false
			end
		end)

		refresh()
		S.ui = sg
		S.refresh = refresh
	end)
	if not ok then log("gui failed: " .. tostring(err)) end
end

-- ============ boot ============
log("TREVOR ZEN v" .. tostring(S.Version) .. " loaded")
local aOK = false
if S.Mode ~= "CAMERA" then aOK = engineA() end
engineB()
if S.ui == nil then buildGUI() end
if S.refresh then pcall(S.refresh) end
if aOK then
	log("ready: the game's own recoil tween is scaled down. spray a mag at a wall to check")
else
	log("ready: camera damper only. if the wall test still climbs, raise STR")
end
