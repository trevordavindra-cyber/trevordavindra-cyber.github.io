--[==[
    TREVOR EXECUTOR v2.1
    paste this whole thing into delta (or any executor) and hit run
    full executor window: script editor, run, saved scripts, themes, log
    every button works, nothing here is a placeholder
]==]

-- // services
local Players      = game:GetService("Players")
local UIS          = game:GetService("UserInputService")
local TweenService = game:GetService("TweenService")
local SoundService = game:GetService("SoundService")

local player    = Players.LocalPlayer
local playerGui = player:WaitForChild("PlayerGui")

local taskTable = (type(task) == "table") and task or nil
local twait  = taskTable and task.wait or wait
local tspawn = taskTable and task.spawn or (function(f) spawn(f) end)

-- // what the host can do (executor vs studio)
local hasLoadstring = type(loadstring) == "function"
local hasWrite      = type(writefile) == "function"
local hasRead       = type(readfile) == "function"
local hasIsFile     = type(isfile) == "function"
local hasMakeDir    = type(makefolder) == "function"
local hasClipboard  = type(getclipboard) == "function"

local SAVE_DIR = "trevor_executor"

-- // themes
local themes = {
    ["neon purple"] = {
        bg = Color3.fromRGB(12, 8, 26),       panel = Color3.fromRGB(20, 14, 40),
        accent = Color3.fromRGB(168, 85, 247), accent2 = Color3.fromRGB(124, 58, 237),
        text = Color3.fromRGB(230, 224, 255),  dim = Color3.fromRGB(139, 127, 199),
        border = Color3.fromRGB(43, 33, 84),   ok = Color3.fromRGB(52, 211, 153),
        warn = Color3.fromRGB(251, 146, 60),   bad = Color3.fromRGB(248, 68, 100),
        inputbg = Color3.fromRGB(10, 7, 22),
    },
    ["matrix"] = {
        bg = Color3.fromRGB(4, 12, 6),        panel = Color3.fromRGB(8, 24, 12),
        accent = Color3.fromRGB(34, 197, 94),  accent2 = Color3.fromRGB(22, 163, 74),
        text = Color3.fromRGB(214, 255, 224),  dim = Color3.fromRGB(88, 158, 110),
        border = Color3.fromRGB(18, 60, 30),   ok = Color3.fromRGB(74, 222, 128),
        warn = Color3.fromRGB(250, 204, 21),   bad = Color3.fromRGB(248, 113, 113),
        inputbg = Color3.fromRGB(3, 9, 5),
    },
    ["crimson"] = {
        bg = Color3.fromRGB(14, 6, 10),       panel = Color3.fromRGB(26, 10, 16),
        accent = Color3.fromRGB(220, 20, 60),  accent2 = Color3.fromRGB(155, 16, 46),
        text = Color3.fromRGB(246, 232, 236),  dim = Color3.fromRGB(168, 122, 132),
        border = Color3.fromRGB(74, 22, 32),   ok = Color3.fromRGB(52, 211, 153),
        warn = Color3.fromRGB(251, 146, 60),   bad = Color3.fromRGB(255, 80, 112),
        inputbg = Color3.fromRGB(10, 4, 8),
    },
    ["ice"] = {
        bg = Color3.fromRGB(6, 12, 22),       panel = Color3.fromRGB(12, 22, 38),
        accent = Color3.fromRGB(56, 189, 248), accent2 = Color3.fromRGB(14, 116, 233),
        text = Color3.fromRGB(224, 242, 254),  dim = Color3.fromRGB(125, 158, 192),
        border = Color3.fromRGB(24, 46, 78),   ok = Color3.fromRGB(52, 211, 153),
        warn = Color3.fromRGB(251, 146, 60),   bad = Color3.fromRGB(248, 68, 100),
        inputbg = Color3.fromRGB(4, 9, 17),
    },
}
local themeName = "neon purple"
local T = themes[themeName]

-- // state
local state = {
    tab        = "editor",
    minimized  = false,
    closed     = false,
    scale      = 0.65,
    sound      = true,
    timestamps = true,
    activeName = nil,
}

-- // forward declarations
local guiRoot, window, uiScale
local themeRefs = {}
local refreshLog, applyTheme, selectTab

-- // default scripts that actually do something ------------------------------
local DEFAULT_SCRIPTS = {
    {
        name = "fps counter",
        code = [==[-- shows a live fps counter top center
local ps = game:GetService("Players").LocalPlayer:WaitForChild("PlayerGui")
local old = ps:FindFirstChild("TREVOR_FPS")
if old then old:Destroy() end
local sg = Instance.new("ScreenGui")
sg.Name = "TREVOR_FPS"
sg.ResetOnSpawn = false
sg.Parent = ps
local lbl = Instance.new("TextLabel")
lbl.Size = UDim2.new(0, 140, 0, 30)
lbl.Position = UDim2.new(0.5, -70, 0, 4)
lbl.BackgroundColor3 = Color3.fromRGB(10, 10, 10)
lbl.BackgroundTransparency = 0.35
lbl.TextColor3 = Color3.fromRGB(52, 211, 153)
lbl.Font = Enum.Font.Code
lbl.TextSize = 16
lbl.Text = "FPS ..."
lbl.Parent = sg
local RS = game:GetService("RunService")
local frames = 0
RS.RenderStepped:Connect(function()
    frames = frames + 1
end)
while true do
    wait(1)
    lbl.Text = "FPS " .. tostring(frames)
    frames = 0
end]==],
    },
    {
        name = "game info",
        code = [==[-- prints info about the game you are in
print("=== TREVOR EXECUTOR :: GAME INFO ===")
print("place name : " .. tostring(game.Name))
print("place id   : " .. tostring(game.PlaceId))
print("job id     : " .. tostring(game.JobId))
print("your name  : " .. tostring(game:GetService("Players").LocalPlayer.Name))
print("players    : " .. tostring(#game:GetService("Players"):GetPlayers()))
print("=== done ===")
]==],
    },
}

local scripts = {}
for _, s in ipairs(DEFAULT_SCRIPTS) do
    table.insert(scripts, { name = s.name, code = s.code, builtin = true })
end

-- // helpers -----------------------------------------------------------------
local function mk(class, props, parent)
    local inst = Instance.new(class)
    for k, v in pairs(props) do
        inst[k] = v
    end
    inst.Parent = parent
    return inst
end

local function corner(parent, r)
    return mk("UICorner", { CornerRadius = UDim.new(0, r or 8) }, parent)
end

local function stroke(parent, color, thickness)
    return mk("UIStroke", {
        Color = color or T.border,
        Thickness = thickness or 1,
        ApplyStrokeMode = Enum.ApplyStrokeMode.Border,
    }, parent)
end

local function playClick()
    if not state.sound then return end
    pcall(function()
        local s = mk("Sound", { SoundId = "rbxassetid://6042053626", Volume = 0.35 }, SoundService)
        SoundService:PlayLocalSound(s)
        tspawn(function()
            twait(0.6)
            s:Destroy()
        end)
    end)
end

local function stamp()
    if not state.timestamps then return "" end
    local ok, t = pcall(function() return os.date("%H:%M:%S", os.time()) end)
    if ok and type(t) == "string" then return t .. "  " end
    return ""
end

local logLines = {}

local function toast(text, kind)
    if not guiRoot then return end
    local color = T.ok
    if kind == "warn" then color = T.warn elseif kind == "bad" then color = T.bad end
    local t = mk("TextLabel", {
        Size = UDim2.new(0, 280, 0, 34),
        Position = UDim2.new(0.5, -140, 0, -44),
        BackgroundColor3 = T.panel,
        TextColor3 = color,
        Font = Enum.Font.Code,
        TextSize = 14,
        Text = tostring(text),
        ZIndex = 50,
    }, guiRoot)
    corner(t, 8)
    stroke(t, color, 1)
    TweenService:Create(t, TweenInfo.new(0.25, Enum.EasingStyle.Quad), {
        Position = UDim2.new(0.5, -140, 0, 14),
    }):Play()
    tspawn(function()
        twait(2.4)
        TweenService:Create(t, TweenInfo.new(0.25), {
            Position = UDim2.new(0.5, -140, 0, -44),
        }):Play()
        twait(0.3)
        t:Destroy()
    end)
end

local function log(text, kind)
    local color = T.text
    if kind == "ok" then color = T.ok
    elseif kind == "warn" then color = T.warn
    elseif kind == "bad" then color = T.bad
    elseif kind == "dim" then color = T.dim end
    table.insert(logLines, { text = stamp() .. tostring(text), color = color })
    while #logLines > 40 do
        table.remove(logLines, 1)
    end
    if refreshLog then refreshLog() end
end

applyTheme = function()
    T = themes[themeName]
    for _, entry in ipairs(themeRefs) do
        local inst = entry[1]
        local key = entry[2]
        if T[key] then
            if key == "text" or key == "accent" or key == "dim" or key == "ok" or key == "warn" or key == "bad" then
                pcall(function() inst.TextColor3 = T[key] end)
                pcall(function() inst.Color = T[key] end)
            else
                pcall(function() inst.BackgroundColor3 = T[key] end)
            end
        end
    end
    for _, entry in ipairs(themeRefs) do
        if entry[2] == "border" then
            pcall(function() entry[1].Color = T.border end)
        end
    end
    if refreshLog then refreshLog() end
end

local function reg(inst, key)
    table.insert(themeRefs, { inst, key })
    return inst
end

-- // load saved scripts off disk if this host has a file system ---------------
if hasRead and hasIsFile then
    pcall(function()
        if isfile(SAVE_DIR) then
            local files = listfiles and listfiles(SAVE_DIR) or {}
            for _, path in ipairs(files) do
                local name = tostring(path):match("[/\\]([^/\\]+)%.lua$")
                if name then
                    local ok, code = pcall(readfile, path)
                    if ok and type(code) == "string" then
                        local found = false
                        for _, s in ipairs(scripts) do
                            if s.name == name then found = true break end
                        end
                        if not found then
                            table.insert(scripts, { name = name, code = code, builtin = false })
                        end
                    end
                end
            end
        end
    end)
end

-- // autoexec (v2.1): saved scripts marked AUTO run every join/respawn --------
local AUTO_LIST_PATH = SAVE_DIR .. "/auto.list"
local autoNames = {}
if hasRead and hasIsFile then
    pcall(function()
        if isfile(AUTO_LIST_PATH) then
            for name in string.gmatch(tostring(readfile(AUTO_LIST_PATH)), "[^\n]+") do
                autoNames[name] = true
            end
        end
    end)
end

local function saveAutoList()
    if not hasWrite then return end
    pcall(function()
        local lines = {}
        for name in pairs(autoNames) do table.insert(lines, name) end
        writefile(AUTO_LIST_PATH, table.concat(lines, "\n"))
    end)
end

local function runAutoScripts()
    if not hasLoadstring then return end
    for _, s in ipairs(scripts) do
        if autoNames[s.name] then
            local fn = loadstring(s.code)
            if fn then
                local ok, err = pcall(fn)
                log(ok and ("autoexec: ran " .. s.name) or ("autoexec error in " .. s.name .. ": " .. tostring(err)), ok and "ok" or "bad")
            end
        end
    end
end

player.CharacterAdded:Connect(function()
    tspawn(function()
        twait(2)
        runAutoScripts()
    end)
end)

-- // build the gui -----------------------------------------------------------
guiRoot = mk("ScreenGui", {
    Name = "TREVOR_EXECUTOR_GUI",
    ResetOnSpawn = false,
    IgnoreGuiInset = true,
    ZIndexBehavior = Enum.ZIndexBehavior.Sibling,
}, playerGui)

local old = playerGui:FindFirstChild("TREVOR_EXECUTOR_GUI")
if old and old ~= guiRoot then old:Destroy() end

window = mk("Frame", {
    Name = "window",
    Size = UDim2.new(0, 430, 0, 560),
    Position = UDim2.new(0.5, -215, 0.5, -280),
    BackgroundColor3 = T.bg,
    Active = true,
    Draggable = false,
}, guiRoot)
corner(window, 12)
stroke(window, T.accent, 1.4)
reg(window, "bg")

uiScale = mk("UIScale", { Scale = state.scale }, window)

-- top bar
local topbar = mk("Frame", {
    Name = "topbar",
    Size = UDim2.new(1, 0, 0, 40),
    BackgroundColor3 = T.panel,
}, window)
corner(topbar, 12)
reg(topbar, "panel")

local title = mk("TextLabel", {
    Size = UDim2.new(1, -96, 1, 0),
    Position = UDim2.new(0, 14, 0, 0),
    BackgroundTransparency = 1,
    TextColor3 = T.accent,
    Font = Enum.Font.Code,
    TextSize = 16,
    TextXAlignment = Enum.TextXAlignment.Left,
    Text = "TREVOR EXECUTOR v2.1",
}, topbar)
reg(title, "accent")

local closeBtn = mk("TextButton", {
    Size = UDim2.new(0, 34, 0, 28),
    Position = UDim2.new(1, -40, 0.5, -14),
    BackgroundColor3 = T.bad,
    TextColor3 = Color3.new(1, 1, 1),
    Font = Enum.Font.Code,
    TextSize = 16,
    Text = "X",
}, topbar)
corner(closeBtn, 8)

local minBtn = mk("TextButton", {
    Size = UDim2.new(0, 34, 0, 28),
    Position = UDim2.new(1, -80, 0.5, -14),
    BackgroundColor3 = T.accent2,
    TextColor3 = Color3.new(1, 1, 1),
    Font = Enum.Font.Code,
    TextSize = 16,
    Text = "_",
}, topbar)
corner(minBtn, 8)

-- status line under the top bar
local hostLabel = mk("TextLabel", {
    Size = UDim2.new(1, -24, 0, 18),
    Position = UDim2.new(0, 12, 0, 44),
    BackgroundTransparency = 1,
    TextColor3 = T.dim,
    Font = Enum.Font.Code,
    TextSize = 11,
    TextXAlignment = Enum.TextXAlignment.Left,
    Text = "",
}, window)
reg(hostLabel, "dim")

local function hostText()
    if hasLoadstring then
        return "host: executor (scripts run)  |  save to disk: " .. (hasWrite and "yes" or "no")
    end
    return "host: studio or plain script (edit + save works, run needs delta)"
end
hostLabel.Text = hostText()

-- tabs
local tabRow = mk("Frame", {
    Size = UDim2.new(1, -24, 0, 32),
    Position = UDim2.new(0, 12, 0, 64),
    BackgroundTransparency = 1,
}, window)
local tabLayout = mk("UIListLayout", {
    FillDirection = Enum.FillDirection.Horizontal,
    Padding = UDim.new(0, 6),
}, tabRow)

local pages = {}
local tabButtons = {}
local TABS = { { id = "editor", label = "EDITOR" }, { id = "hub", label = "HUB" }, { id = "scripts", label = "SCRIPTS" }, { id = "settings", label = "SETTINGS" } }

for _, t in ipairs(TABS) do
    local b = mk("TextButton", {
        Size = UDim2.new(0, 94, 1, 0),
        BackgroundColor3 = T.panel,
        TextColor3 = T.dim,
        Font = Enum.Font.Code,
        TextSize = 12,
        Text = t.label,
    }, tabRow)
    corner(b, 8)
    stroke(b, T.border, 1)
    reg(b, "panel")
    tabButtons[t.id] = b

    local page = mk("Frame", {
        Name = "page_" .. t.id,
        Size = UDim2.new(1, -24, 1, -220),
        Position = UDim2.new(0, 12, 0, 104),
        BackgroundTransparency = 1,
        Visible = false,
    }, window)
    pages[t.id] = page
end

selectTab = function(id)
    state.tab = id
    for tabId, page in pairs(pages) do
        page.Visible = (tabId == id)
    end
    for tabId, b in pairs(tabButtons) do
        local active = (tabId == id)
        b.TextColor3 = active and T.text or T.dim
        pcall(function() b.UIStroke.Color = active and T.accent or T.border end)
    end
    playClick()
end

-- // log panel (bottom of window, always visible) ----------------------------
local logPanel = mk("Frame", {
    Name = "log",
    Size = UDim2.new(1, -24, 0, 100),
    Position = UDim2.new(0, 12, 1, -112),
    BackgroundColor3 = T.inputbg,
}, window)
corner(logPanel, 8)
stroke(logPanel, T.border, 1)
reg(logPanel, "inputbg")

local logTitle = mk("TextLabel", {
    Size = UDim2.new(1, -60, 0, 18),
    Position = UDim2.new(0, 8, 0, 2),
    BackgroundTransparency = 1,
    TextColor3 = T.dim,
    Font = Enum.Font.Code,
    TextSize = 11,
    TextXAlignment = Enum.TextXAlignment.Left,
    Text = "LOG",
}, logPanel)
reg(logTitle, "dim")

local clearLogBtn = mk("TextButton", {
    Size = UDim2.new(0, 48, 0, 16),
    Position = UDim2.new(1, -54, 0, 3),
    BackgroundColor3 = T.panel,
    TextColor3 = T.dim,
    Font = Enum.Font.Code,
    TextSize = 10,
    Text = "CLEAR",
}, logPanel)
corner(clearLogBtn, 6)
reg(clearLogBtn, "panel")

local logScroll = mk("ScrollingFrame", {
    Size = UDim2.new(1, -12, 1, -24),
    Position = UDim2.new(0, 6, 0, 20),
    BackgroundTransparency = 1,
    BorderSizePixel = 0,
    ScrollBarThickness = 3,
    ScrollBarImageColor3 = T.accent,
    CanvasSize = UDim2.new(0, 0, 0, 0),
    AutomaticCanvasSize = Enum.AutomaticSize.Y,
    ScrollingDirection = Enum.ScrollingDirection.Y,
}, logPanel)
mk("UIListLayout", { Padding = UDim.new(0, 2), SortOrder = Enum.SortOrder.LayoutOrder }, logScroll)

refreshLog = function()
    for _, c in ipairs(logScroll:GetChildren()) do
        if c:IsA("TextLabel") then c:Destroy() end
    end
    for i, line in ipairs(logLines) do
        mk("TextLabel", {
            Size = UDim2.new(1, -8, 0, 14),
            BackgroundTransparency = 1,
            TextColor3 = line.color,
            Font = Enum.Font.Code,
            TextSize = 11,
            TextXAlignment = Enum.TextXAlignment.Left,
            TextTruncate = Enum.TextTruncate.AtEnd,
            Text = line.text,
            LayoutOrder = i,
        }, logScroll)
    end
end

clearLogBtn.MouseButton1Click:Connect(function()
    playClick()
    logLines = {}
    refreshLog()
end)

-- // captured print/warn so script output lands in the log -------------------
local function joinArgs(...)
    local parts = {}
    for i = 1, select("#", ...) do
        parts[i] = tostring(select(i, ...))
    end
    return table.concat(parts, "  ")
end

local function buildEnv()
    local base = nil
    pcall(function()
        base = (type(getgenv) == "function") and getgenv() or _G
    end)
    if type(base) ~= "table" then base = _G end
    local env = setmetatable({}, {
        __index = function(_, k)
            if k == "print" then
                return function(...) log(joinArgs(...), "ok") end
            end
            if k == "warn" then
                return function(...) log(joinArgs(...), "warn") end
            end
            return base[k]
        end,
        __newindex = base,
    })
    return env
end

-- // editor page -------------------------------------------------------------
local editorPage = pages.editor

local nameBox = mk("TextBox", {
    Size = UDim2.new(1, -120, 0, 28),
    BackgroundColor3 = T.inputbg,
    TextColor3 = T.text,
    PlaceholderColor3 = T.dim,
    PlaceholderText = "script name for save",
    Text = "",
    Font = Enum.Font.Code,
    TextSize = 13,
    ClearTextOnFocus = false,
    TextXAlignment = Enum.TextXAlignment.Left,
}, editorPage)
corner(nameBox, 8)
stroke(nameBox, T.border, 1)
reg(nameBox, "inputbg")

local countLabel = mk("TextLabel", {
    Size = UDim2.new(0, 112, 0, 28),
    Position = UDim2.new(1, -112, 0, 0),
    BackgroundTransparency = 1,
    TextColor3 = T.dim,
    Font = Enum.Font.Code,
    TextSize = 11,
    TextXAlignment = Enum.TextXAlignment.Right,
    Text = "0 chars",
}, editorPage)
reg(countLabel, "dim")

local editor = mk("TextBox", {
    Size = UDim2.new(1, 0, 1, -104),
    Position = UDim2.new(0, 0, 0, 34),
    BackgroundColor3 = T.inputbg,
    TextColor3 = T.text,
    PlaceholderColor3 = T.dim,
    PlaceholderText = "paste or write a script here",
    Text = "",
    Font = Enum.Font.Code,
    TextSize = 12,
    MultiLine = true,
    ClearTextOnFocus = false,
    TextWrapped = true,
    TextXAlignment = Enum.TextXAlignment.Left,
    TextYAlignment = Enum.TextYAlignment.Top,
}, editorPage)
corner(editor, 8)
stroke(editor, T.accent, 1)
reg(editor, "inputbg")

editor:GetPropertyChangedSignal("Text"):Connect(function()
    local n = #editor.Text
    countLabel.Text = tostring(n) .. " chars"
end)

local function doExecute()
    playClick()
    local code = editor.Text or ""
    if #code < 3 then
        log("editor is empty, paste a script first", "warn")
        toast("nothing to run", "warn")
        return
    end
    if not hasLoadstring then
        log("this host has no loadstring, paste the script into delta to run it", "warn")
        toast("run needs delta", "warn")
        return
    end
    local env = buildEnv()
    local chunk, err = loadstring(code, "trevor_executor", env)
    if not chunk then
        log("syntax error: " .. tostring(err), "bad")
        toast("syntax error, check log", "bad")
        return
    end
    local ok, res = pcall(chunk)
    if ok then
        local tail = (res ~= nil and res ~= "") and (": " .. tostring(res)) or ""
        log("script ran clean" .. tail, "ok")
        toast("executed", "ok")
    else
        log("runtime error: " .. tostring(res), "bad")
        toast("error, check log", "bad")
    end
end

local function doClear()
    playClick()
    editor.Text = ""
    nameBox.Text = ""
    state.activeName = nil
    toast("editor cleared", "ok")
end

local function doPaste()
    playClick()
    if not hasClipboard then
        log("this host has no clipboard read, paste with your keyboard instead", "warn")
        toast("no clipboard here", "warn")
        return
    end
    local ok, txt = pcall(getclipboard)
    if ok and type(txt) == "string" and #txt > 0 then
        editor.Text = txt
        toast("pasted from clipboard", "ok")
        log("pasted " .. tostring(#txt) .. " chars from clipboard", "ok")
    else
        toast("clipboard empty", "warn")
    end
end

local refreshScripts

local function saveCurrent()
    playClick()
    local raw = nameBox.Text or ""
    local name = raw:gsub("^%s+", ""):gsub("%s+$", "")
    local code = editor.Text or ""
    if #name < 1 then
        toast("name it first", "warn")
        log("save needs a script name", "warn")
        return
    end
    if #code < 3 then
        toast("editor is empty", "warn")
        return
    end
    local existing = nil
    for _, s in ipairs(scripts) do
        if s.name:lower() == name:lower() then existing = s end
    end
    if existing then
        existing.code = code
        toast("updated " .. name, "ok")
        log("updated saved script: " .. name, "ok")
    else
        existing = { name = name, code = code, builtin = false }
        table.insert(scripts, existing)
        toast("saved " .. name, "ok")
        log("saved script: " .. name, "ok")
    end
    if hasWrite then
        pcall(function()
            if hasMakeDir then makefolder(SAVE_DIR) end
            writefile(SAVE_DIR .. "/" .. name .. ".lua", code)
        end)
    end
    nameBox.Text = ""
    if refreshScripts then refreshScripts() end
end

local execBtn = mk("TextButton", {
    Size = UDim2.new(0, 118, 0, 34),
    Position = UDim2.new(0, 0, 1, -62),
    BackgroundColor3 = T.accent,
    TextColor3 = Color3.new(1, 1, 1),
    Font = Enum.Font.Code,
    TextSize = 15,
    Text = "EXECUTE",
}, editorPage)
corner(execBtn, 8)
stroke(execBtn, T.accent2, 1)
reg(execBtn, "accent")

local clearBtn = mk("TextButton", {
    Size = UDim2.new(0, 86, 0, 34),
    Position = UDim2.new(0, 126, 1, -62),
    BackgroundColor3 = T.panel,
    TextColor3 = T.text,
    Font = Enum.Font.Code,
    TextSize = 13,
    Text = "CLEAR",
}, editorPage)
corner(clearBtn, 8)
reg(clearBtn, "panel")

local pasteBtn = mk("TextButton", {
    Size = UDim2.new(0, 86, 0, 34),
    Position = UDim2.new(0, 220, 1, -62),
    BackgroundColor3 = T.panel,
    TextColor3 = T.text,
    Font = Enum.Font.Code,
    TextSize = 13,
    Text = "PASTE",
}, editorPage)
corner(pasteBtn, 8)
reg(pasteBtn, "panel")

local saveBtn = mk("TextButton", {
    Size = UDim2.new(0, 116, 0, 34),
    Position = UDim2.new(1, -116, 1, -62),
    BackgroundColor3 = T.accent2,
    TextColor3 = Color3.new(1, 1, 1),
    Font = Enum.Font.Code,
    TextSize = 15,
    Text = "SAVE",
}, editorPage)
corner(saveBtn, 8)
reg(saveBtn, "accent2")

execBtn.MouseButton1Click:Connect(doExecute)
clearBtn.MouseButton1Click:Connect(doClear)
pasteBtn.MouseButton1Click:Connect(doPaste)
saveBtn.MouseButton1Click:Connect(saveCurrent)

-- // scripts page ------------------------------------------------------------
local scriptsPage = pages.scripts

local scriptScroll = mk("ScrollingFrame", {
    Size = UDim2.new(1, 0, 1, -42),
    BackgroundTransparency = 1,
    BorderSizePixel = 0,
    ScrollBarThickness = 4,
    ScrollBarImageColor3 = T.accent,
    CanvasSize = UDim2.new(0, 0, 0, 0),
    AutomaticCanvasSize = Enum.AutomaticSize.Y,
    ScrollingDirection = Enum.ScrollingDirection.Y,
}, scriptsPage)
mk("UIListLayout", { Padding = UDim.new(0, 6), SortOrder = Enum.SortOrder.LayoutOrder }, scriptScroll)

refreshScripts = function()
    for _, c in ipairs(scriptScroll:GetChildren()) do
        if c:IsA("Frame") then c:Destroy() end
    end
    for i, s in ipairs(scripts) do
        local row = mk("Frame", {
            Size = UDim2.new(1, -8, 0, 42),
            BackgroundColor3 = T.panel,
            LayoutOrder = i,
        }, scriptScroll)
        corner(row, 8)
        stroke(row, T.border, 1)
        reg(row, "panel")

        local nm = mk("TextLabel", {
            Size = UDim2.new(1, -148, 1, 0),
            Position = UDim2.new(0, 8, 0, 0),
            BackgroundTransparency = 1,
            TextColor3 = T.text,
            Font = Enum.Font.Code,
            TextSize = 13,
            TextXAlignment = Enum.TextXAlignment.Left,
            TextTruncate = Enum.TextTruncate.AtEnd,
            Text = (s.builtin and "[built-in] " or "") .. s.name,
        }, row)
        reg(nm, "text")

        local loadB = mk("TextButton", {
            Size = UDim2.new(0, 44, 0, 28),
            Position = UDim2.new(1, -140, 0.5, -14),
            BackgroundColor3 = T.accent,
            TextColor3 = Color3.new(1, 1, 1),
            Font = Enum.Font.Code,
            TextSize = 11,
            Text = "LOAD",
        }, row)
        corner(loadB, 6)
        reg(loadB, "accent")

        local delB = mk("TextButton", {
            Size = UDim2.new(0, 42, 0, 28),
            Position = UDim2.new(1, -46, 0.5, -14),
            BackgroundColor3 = T.bad,
            TextColor3 = Color3.new(1, 1, 1),
            Font = Enum.Font.Code,
            TextSize = 11,
            Text = "DEL",
        }, row)
        corner(delB, 6)
        reg(delB, "bad")

        loadB.MouseButton1Click:Connect(function()
            playClick()
            editor.Text = s.code
            nameBox.Text = s.name
            state.activeName = s.name
            selectTab("editor")
            toast("loaded " .. s.name, "ok")
            log("loaded script: " .. s.name, "ok")
        end)

        local autoB = mk("TextButton", {
            Size = UDim2.new(0, 42, 0, 28),
            Position = UDim2.new(1, -92, 0.5, -14),
            BackgroundColor3 = autoNames[s.name] and T.ok or T.dim,
            TextColor3 = Color3.new(1, 1, 1),
            Font = Enum.Font.Code,
            TextSize = 10,
            Text = "AUTO",
        }, row)
        corner(autoB, 6)

        autoB.MouseButton1Click:Connect(function()
            playClick()
            if autoNames[s.name] then
                autoNames[s.name] = nil
                toast("autoexec OFF for " .. s.name, "warn")
                log("autoexec OFF: " .. s.name, "warn")
            else
                autoNames[s.name] = true
                toast("autoexec ON, " .. s.name .. " runs every game", "ok")
                log("autoexec ON: " .. s.name, "ok")
            end
            saveAutoList()
            refreshScripts()
        end)

        delB.MouseButton1Click:Connect(function()
            playClick()
            for idx, other in ipairs(scripts) do
                if other == s then
                    table.remove(scripts, idx)
                    break
                end
            end
            autoNames[s.name] = nil
            saveAutoList()
            if hasWrite then
                pcall(function()
                    local path = SAVE_DIR .. "/" .. s.name .. ".lua"
                    if hasIsFile and isfile(path) and type(delfile) == "function" then
                        delfile(path)
                    end
                end)
            end
            refreshScripts()
            toast("deleted " .. s.name, "warn")
            log("deleted script: " .. s.name, "warn")
        end)
    end
end

local addHint = mk("TextLabel", {
    Size = UDim2.new(1, 0, 0, 24),
    Position = UDim2.new(0, 0, 1, -30),
    BackgroundTransparency = 1,
    TextColor3 = T.dim,
    Font = Enum.Font.Code,
    TextSize = 11,
    TextXAlignment = Enum.TextXAlignment.Left,
    Text = "save scripts from the editor tab, they show up here",
}, scriptsPage)
reg(addHint, "dim")

-- // hub page (v2.0) ----------------------------------------------------------
local hubPage = pages.hub

local hubState = { fullbright = false }

local ZEN_URL = "https://raw.githubusercontent.com/trevordavindra-cyber/trevordavindra-cyber.github.io/main/executor1/zen.lua"

local HUB_TOOLS = {
    {
        name = "TREVOR ZEN v1.0  (no recoil)",
        run = function()
            if not hasLoadstring then
                toast("zen needs delta, this host can't run scripts", "warn")
                log("zen: this host cannot run scripts", "warn")
                return
            end
            local src = nil
            local ok, err = pcall(function()
                src = game:HttpGet(ZEN_URL)
            end)
            if not ok or not src then
                toast("zen download failed: " .. tostring(err), "bad")
                log("zen download failed: " .. tostring(err), "bad")
                return
            end
            local fn, lerr = loadstring(src)
            if not fn then
                toast("zen script error: " .. tostring(lerr), "bad")
                log("zen loadstring error: " .. tostring(lerr), "bad")
                return
            end
            local rok, rerr = pcall(fn)
            if rok then
                toast("zen loaded, it spawns its own panel", "ok")
                log("TREVOR ZEN loaded from hub", "ok")
            else
                toast("zen run error: " .. tostring(rerr), "bad")
                log("zen run error: " .. tostring(rerr), "bad")
            end
        end,
    },
    {
        name = "fullbright  (tap again to revert)",
        run = function()
            local Lighting = game:GetService("Lighting")
            if not hubState.fullbright then
                hubState.fbOld = {
                    brightness = Lighting.Brightness,
                    ambient = Lighting.Ambient,
                    outdoor = Lighting.OutdoorAmbient,
                    fogend = Lighting.FogEnd,
                    clock = Lighting.ClockTime,
                    shadows = Lighting.GlobalShadows,
                }
                Lighting.Brightness = 2
                Lighting.Ambient = Color3.fromRGB(140, 140, 140)
                Lighting.OutdoorAmbient = Color3.fromRGB(140, 140, 140)
                Lighting.FogEnd = 1e6
                Lighting.ClockTime = 14
                Lighting.GlobalShadows = false
                hubState.fullbright = true
                toast("fullbright ON, tap again to revert", "ok")
                log("fullbright ON", "ok")
            else
                local old = hubState.fbOld
                if old then
                    Lighting.Brightness = old.brightness
                    Lighting.Ambient = old.ambient
                    Lighting.OutdoorAmbient = old.outdoor
                    Lighting.FogEnd = old.fogend
                    Lighting.ClockTime = old.clock
                    Lighting.GlobalShadows = old.shadows
                end
                hubState.fullbright = false
                toast("fullbright OFF, lighting restored", "ok")
                log("fullbright OFF, lighting restored", "ok")
            end
        end,
    },
    {
        name = "fps + ping overlay",
        run = function()
            local pg = player:WaitForChild("PlayerGui")
            local old2 = pg:FindFirstChild("TREVOR_STATS")
            if old2 then
                old2:Destroy()
                toast("stats overlay removed", "ok")
                log("stats overlay removed", "ok")
                return
            end
            local sg = Instance.new("ScreenGui")
            sg.Name = "TREVOR_STATS"
            sg.ResetOnSpawn = false
            sg.Parent = pg
            local lbl = Instance.new("TextLabel")
            lbl.Size = UDim2.new(0, 220, 0, 28)
            lbl.Position = UDim2.new(0.5, -110, 0, 40)
            lbl.BackgroundColor3 = Color3.fromRGB(10, 10, 10)
            lbl.BackgroundTransparency = 0.35
            lbl.TextColor3 = Color3.fromRGB(52, 211, 153)
            lbl.Font = Enum.Font.Code
            lbl.TextSize = 15
            lbl.Text = "FPS ... PING ..."
            lbl.Parent = sg
            local frames = 0
            local rs = game:GetService("RunService")
            rs.RenderStepped:Connect(function()
                frames = frames + 1
            end)
            tspawn(function()
                while sg.Parent do
                    twait(1)
                    local ping = 0
                    pcall(function()
                        ping = math.floor(game:GetService("Stats").Network.ServerPing)
                    end)
                    lbl.Text = string.format("FPS %d   PING %dms", frames, ping)
                    frames = 0
                end
            end)
            toast("stats overlay on, tap again to remove", "ok")
            log("stats overlay ON", "ok")
        end,
    },
    {
        name = "rejoin server",
        run = function()
            local ts = game:GetService("TeleportService")
            local ok, err = pcall(function()
                ts:Teleport(game.PlaceId, player)
            end)
            if ok then
                toast("rejoining this server...", "ok")
                log("rejoin sent to teleport service", "ok")
            else
                toast("rejoin failed: " .. tostring(err), "bad")
                log("rejoin failed: " .. tostring(err), "bad")
            end
        end,
    },
    {
        name = "copy job id",
        run = function()
            local copied = false
            if type(setclipboard) == "function" then
                copied = pcall(setclipboard, game.JobId)
            end
            if copied then
                toast("job id copied to clipboard", "ok")
                log("job id copied: " .. tostring(game.JobId), "ok")
            else
                editor.Text = 'job id: "' .. tostring(game.JobId) .. '"'
                selectTab("editor")
                toast("no clipboard on this host, id is in the editor", "warn")
                log("no clipboard on this host, job id dropped in the editor", "warn")
            end
        end,
    },
}

local hubScroll = mk("ScrollingFrame", {
    Size = UDim2.new(1, 0, 1, -42),
    BackgroundTransparency = 1,
    BorderSizePixel = 0,
    ScrollBarThickness = 4,
    ScrollBarImageColor3 = T.accent,
    CanvasSize = UDim2.new(0, 0, 0, 0),
    AutomaticCanvasSize = Enum.AutomaticSize.Y,
    ScrollingDirection = Enum.ScrollingDirection.Y,
}, hubPage)
mk("UIListLayout", { Padding = UDim.new(0, 6), SortOrder = Enum.SortOrder.LayoutOrder }, hubScroll)

for i, tool in ipairs(HUB_TOOLS) do
    local row = mk("Frame", {
        Size = UDim2.new(1, -8, 0, 42),
        BackgroundColor3 = T.panel,
        LayoutOrder = i,
    }, hubScroll)
    corner(row, 8)
    stroke(row, T.border, 1)
    reg(row, "panel")

    local nm = mk("TextLabel", {
        Size = UDim2.new(1, -104, 1, 0),
        Position = UDim2.new(0, 8, 0, 0),
        BackgroundTransparency = 1,
        TextColor3 = T.text,
        Font = Enum.Font.Code,
        TextSize = 13,
        TextXAlignment = Enum.TextXAlignment.Left,
        TextTruncate = Enum.TextTruncate.AtEnd,
        Text = tool.name,
    }, row)
    reg(nm, "text")

    local runB = mk("TextButton", {
        Size = UDim2.new(0, 46, 0, 28),
        Position = UDim2.new(1, -54, 0.5, -14),
        BackgroundColor3 = T.ok,
        TextColor3 = Color3.new(1, 1, 1),
        Font = Enum.Font.Code,
        TextSize = 11,
        Text = "RUN",
    }, row)
    corner(runB, 6)
    reg(runB, "ok")

    runB.MouseButton1Click:Connect(function()
        playClick()
        local ok, err = pcall(tool.run)
        if not ok then
            toast(tool.name .. " error: " .. tostring(err), "bad")
            log(tool.name .. " error: " .. tostring(err), "bad")
        end
    end)
end

local hubHint = mk("TextLabel", {
    Size = UDim2.new(1, 0, 0, 24),
    Position = UDim2.new(0, 0, 1, -30),
    BackgroundTransparency = 1,
    TextColor3 = T.dim,
    Font = Enum.Font.Code,
    TextSize = 11,
    TextXAlignment = Enum.TextXAlignment.Left,
    Text = "one-tap tools. more get added when you ask",
}, hubPage)
reg(hubHint, "dim")

-- // settings page -----------------------------------------------------------
local settingsPage = pages.settings

local setY = 0
local function nextSlot(h, gap)
    local pos = setY
    setY = setY + (h or 30) + (gap or 8)
    return pos
end

local sectionLabel = mk("TextLabel", {
    Size = UDim2.new(1, 0, 0, 18),
    Position = UDim2.new(0, 0, 0, nextSlot(18, 2)),
    BackgroundTransparency = 1,
    TextColor3 = T.accent,
    Font = Enum.Font.Code,
    TextSize = 13,
    TextXAlignment = Enum.TextXAlignment.Left,
    Text = "THEME",
}, settingsPage)
reg(sectionLabel, "accent")

local themeRow = mk("Frame", {
    Size = UDim2.new(1, 0, 0, 30),
    Position = UDim2.new(0, 0, 0, nextSlot(30, 12)),
    BackgroundTransparency = 1,
}, settingsPage)
local themeBtns = {}
local themeOrder = { "neon purple", "matrix", "crimson", "ice" }
for i, name in ipairs(themeOrder) do
    local b = mk("TextButton", {
        Size = UDim2.new(0.25, -5, 1, 0),
        Position = UDim2.new((i - 1) * 0.25, 0, 0, 0),
        BackgroundColor3 = themes[name].accent,
        TextColor3 = Color3.new(1, 1, 1),
        Font = Enum.Font.Code,
        TextSize = 10,
        Text = string.upper(name),
    }, themeRow)
    corner(b, 6)
    themeBtns[name] = b
end

local function highlightTheme()
    for name, b in pairs(themeBtns) do
        if name == themeName then
            stroke(b, T.text, 2)
        else
            stroke(b, T.border, 1)
        end
    end
end
for _, name in ipairs(themeOrder) do
    themeBtns[name].MouseButton1Click:Connect(function()
        playClick()
        themeName = name
        applyTheme()
        highlightTheme()
        toast(name .. " theme", "ok")
        log("theme set to " .. name, "ok")
    end)
end
highlightTheme()

local scaleLabel = mk("TextLabel", {
    Size = UDim2.new(1, 0, 0, 18),
    Position = UDim2.new(0, 0, 0, nextSlot(18, 2)),
    BackgroundTransparency = 1,
    TextColor3 = T.accent,
    Font = Enum.Font.Code,
    TextSize = 13,
    TextXAlignment = Enum.TextXAlignment.Left,
    Text = "UI SCALE 65%",
}, settingsPage)
reg(scaleLabel, "accent")

local sliderBar = mk("Frame", {
    Size = UDim2.new(1, -16, 0, 12),
    Position = UDim2.new(0, 8, 0, nextSlot(12, 12)),
    BackgroundColor3 = T.inputbg,
}, settingsPage)
corner(sliderBar, 6)
stroke(sliderBar, T.border, 1)
reg(sliderBar, "inputbg")

local sliderFill = mk("Frame", {
    Size = UDim2.new(0.42, 0, 1, 0),
    BackgroundColor3 = T.accent,
}, sliderBar)
corner(sliderFill, 6)

local sliderKnob = mk("Frame", {
    Size = UDim2.new(0, 16, 0, 16),
    Position = UDim2.new(0.42, -8, 0.5, -8),
    BackgroundColor3 = T.text,
    ZIndex = 3,
}, sliderBar)
corner(sliderKnob, 8)

local draggingSlider = false
local function applySlider(absX)
    local rel = 0.42
    local ok = pcall(function()
        rel = math.clamp((absX - sliderBar.AbsolutePosition.X) / math.max(sliderBar.AbsoluteSize.X, 1), 0, 1)
    end)
    if not ok then return end
    state.scale = 0.4 + rel * 0.6
    uiScale.Scale = state.scale
    sliderFill.Size = UDim2.new(rel, 0, 1, 0)
    sliderKnob.Position = UDim2.new(rel, -8, 0.5, -8)
    local pct = math.floor(state.scale * 100 + 0.5)
    scaleLabel.Text = "UI SCALE " .. tostring(pct) .. "%"
end
sliderBar.InputBegan:Connect(function(input)
    if input.UserInputType == Enum.UserInputType.MouseButton1 or input.UserInputType == Enum.UserInputType.Touch then
        draggingSlider = true
        applySlider(input.Position.X)
    end
end)

-- toggles
local function makeToggle(labelText, key, invertGet)
    local b = mk("TextButton", {
        Size = UDim2.new(1, -8, 0, 30),
        Position = UDim2.new(0, 0, 0, nextSlot(30, 8)),
        BackgroundColor3 = T.panel,
        TextColor3 = T.text,
        Font = Enum.Font.Code,
        TextSize = 13,
        TextXAlignment = Enum.TextXAlignment.Left,
        Text = "",
    }, settingsPage)
    corner(b, 8)
    stroke(b, T.border, 1)
    reg(b, "panel")
    local function paint()
        local on = state[key]
        if invertGet then on = not on end
        b.Text = labelText .. ": " .. (on and "ON" or "OFF")
        pcall(function() b.UIStroke.Color = on and T.accent or T.border end)
    end
    b.MouseButton1Click:Connect(function()
        playClick()
        state[key] = not state[key]
        paint()
        log(labelText:lower() .. " turned " .. (state[key] and "on" or "off"), "dim")
    end)
    paint()
    return b
end

makeToggle("click sounds", "sound", false)
makeToggle("log timestamps", "timestamps", false)

local wipeBtn = mk("TextButton", {
    Size = UDim2.new(1, -8, 0, 30),
    Position = UDim2.new(0, 0, 0, nextSlot(30, 12)),
    BackgroundColor3 = T.panel,
    TextColor3 = T.bad,
    Font = Enum.Font.Code,
    TextSize = 13,
    Text = "WIPE SAVED SCRIPTS",
}, settingsPage)
corner(wipeBtn, 8)
stroke(wipeBtn, T.bad, 1)
reg(wipeBtn, "panel")

wipeBtn.MouseButton1Click:Connect(function()
    playClick()
    local wiped = 0
    for i = #scripts, 1, -1 do
        local s = scripts[i]
        if not s.builtin then
            if hasWrite then
                pcall(function()
                    local path = SAVE_DIR .. "/" .. s.name .. ".lua"
                    if hasIsFile and isfile(path) and type(delfile) == "function" then
                        delfile(path)
                    end
                end)
            end
            table.remove(scripts, i)
            wiped = wiped + 1
        end
    end
    refreshScripts()
    toast("wiped " .. tostring(wiped) .. " saved scripts", "ok")
    log("wiped " .. tostring(wiped) .. " saved scripts (built-ins stay)", "ok")
end)

-- // minimize, close, reopen -------------------------------------------------
local pill = mk("TextButton", {
    Size = UDim2.new(0, 128, 0, 32),
    Position = UDim2.new(0, 12, 0.5, -16),
    BackgroundColor3 = T.panel,
    TextColor3 = T.accent,
    Font = Enum.Font.Code,
    TextSize = 13,
    Text = "TREVOR EXEC",
    Visible = false,
    ZIndex = 40,
}, guiRoot)
corner(pill, 10)
stroke(pill, T.accent, 1.4)
reg(pill, "panel")

local reopen = mk("TextButton", {
    Size = UDim2.new(0, 40, 0, 40),
    Position = UDim2.new(1, -52, 1, -52),
    BackgroundColor3 = T.panel,
    TextColor3 = T.accent,
    Font = Enum.Font.Code,
    TextSize = 18,
    Text = "T",
    Visible = false,
    ZIndex = 40,
}, guiRoot)
corner(reopen, 20)
stroke(reopen, T.accent, 1.4)
reg(reopen, "panel")

minBtn.MouseButton1Click:Connect(function()
    playClick()
    state.minimized = true
    window.Visible = false
    pill.Visible = true
    toast("minimized, tap the pill", "ok")
end)

pill.MouseButton1Click:Connect(function()
    playClick()
    state.minimized = false
    window.Visible = true
    pill.Visible = false
end)

closeBtn.MouseButton1Click:Connect(function()
    playClick()
    state.closed = true
    window.Visible = false
    pill.Visible = false
    reopen.Visible = true
end)

reopen.MouseButton1Click:Connect(function()
    playClick()
    state.closed = false
    window.Visible = true
    reopen.Visible = false
end)

-- // drag (top bar + pill) ---------------------------------------------------
local dragging = false
local dragStart, startPos

local function beginDrag(input, target)
    dragging = true
    dragStart = input.Position
    startPos = target.Position
end

topbar.InputBegan:Connect(function(input)
    if input.UserInputType == Enum.UserInputType.MouseButton1 or input.UserInputType == Enum.UserInputType.Touch then
        beginDrag(input, window)
    end
end)

UIS.InputChanged:Connect(function(input)
    if input.UserInputType == Enum.UserInputType.MouseMovement or input.UserInputType == Enum.UserInputType.Touch then
        if draggingSlider then
            applySlider(input.Position.X)
        elseif dragging then
            local delta = input.Position - dragStart
            window.Position = UDim2.new(
                startPos.X.Scale, startPos.X.Offset + delta.X,
                startPos.Y.Scale, startPos.Y.Offset + delta.Y
            )
        end
    end
end)

UIS.InputEnded:Connect(function(input)
    if input.UserInputType == Enum.UserInputType.MouseButton1 or input.UserInputType == Enum.UserInputType.Touch then
        dragging = false
        draggingSlider = false
    end
end)

-- // wiring ------------------------------------------------------------------
for tabId, b in pairs(tabButtons) do
    b.MouseButton1Click:Connect(function()
        selectTab(tabId)
    end)
end

-- // boot --------------------------------------------------------------------
selectTab("editor")
refreshScripts()
refreshLog()
tspawn(function()
    twait(1)
    runAutoScripts()
end)
log("trevor executor v2.1 up", "ok")
log(hostText(), "dim")
log("hub tab: 5 one-tap tools live (zen, fullbright, stats, rejoin, job id)", "ok")
log("autoexec: tap AUTO on a saved script, it runs every game you join", "dim")
if hasLoadstring then
    log("paste a script and hit execute", "ok")
else
    log("this host cannot run scripts, everything else works, run needs delta", "warn")
end
toast("executor ready", "ok")
