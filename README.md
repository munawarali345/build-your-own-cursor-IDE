# 🤖 AI Agent - Build Your Own Cursor IDE

A powerful AI agent built from scratch using Groq API that can execute commands, create files, and build complete applications on your local machine.

## 🚀 Features

### Core Capabilities
- **Execute Terminal Commands** - Run system commands (npm, git, mkdir, etc.)
- **File Operations** - Create, read, and write files (HTML, CSS, JS, JSON, etc.)
- **Weather Information** - Get weather data for any city
- **ReAct Agent** - Uses Think → Action → Observe → Output pattern

### Windows Compatibility
- ✅ Converts Linux/Mac commands to Windows PowerShell equivalents
- ✅ Handles `&&` → `;` command chaining
- ✅ Translates `touch`, `cat`, `ls`, `rm` to PowerShell commands
- ✅ No need for WSL or Git Bash!

### Smart App Generation
- Creates **complete, working applications**
- Automatically skips unnecessary `npm install` for simple HTML/CSS/JS projects
- Generates full-featured apps with all necessary functionality

## 📦 Installation

```bash
# Clone the repository
git clone <your-repo-url>
cd Build-your-own-Cursor-IDE

# Install dependencies (using pnpm)
pnpm install

# Create .env file
echo "GROQ_API_KEY=your_api_key_here" > .env
```

### Using pnpm
This project uses **pnpm** (package manager). Make sure you have pnpm installed:
```bash
npm install -g pnpm
```

### Get Your Free Groq API Key
1. Visit [groq.com](https://console.groq.com/keys)
2. Create a free account
3. Generate a new API key
4. Add it to your `.env` file

## 🎮 Usage

```bash
# Run the agent (using pnpm)
pnpm dev
```

Then type your query! Example:
```
>> create a weather app with html css and js
```

## 🛠️ Available Tools

| Tool | Description |
|------|-------------|
| `getWeatherInfo(city)` | Get weather for a city |
| `executeCommand(cmd)` | Run terminal commands |
| `writeFile({filePath, content})` | Create/edit files |
| `readFile(filePath)` | Read file contents |

## 📁 Project Structure

```
Build-your-own-Cursor-IDE/
├── index.js          # Main agent code
├── package.json      # Dependencies
├── .env             # API keys (not committed)
├── weather_app/     # Example: weather app created by agent
└── README.md        # This file
```

## 🔧 How It Works

### 1. ReAct Agent Pattern
The agent follows the ReAct (Reasoning + Acting) loop:
```
User Query → THINK → ACTION → OBSERVE → OUTPUT
```

### 2. Command Translation
Automatically converts Unix commands to Windows PowerShell:
| Unix | Windows PowerShell |
|------|-------------------|
| `&&` | `;` |
| `touch file` | `New-Item -ItemType File` |
| `cat file` | `Get-Content` |
| `ls` | `dir` |
| `rm file` | `Remove-Item` |

### 3. Smart File Creation
Uses Node.js `fs` module for cross-platform file operations instead of shell commands.

## 🎯 Example Interactions

### Create a Weather App
```
>> create a weather app in html css and js
```
→ Creates `weather_app/` folder with complete HTML, CSS, and JS files

### Read a File
```
>> what's in package.json
```
→ Returns the contents of package.json

### Run Terminal Commands
```
>> install express in my project
```
→ Runs `pnpm add express`

## ⚠️ Known Limitations

- **Rate Limits**: Free Groq tier has daily token limits
- **Single User**: Currently CLI-based (one user at a time)
- **No Persistence**: Sessions reset when app restarts

## 🔮 Future Improvements

Want to make it production-ready? Here's what you can add:

- [ ] Multiple LLM providers (OpenAI, Anthropic)
- [ ] Web interface (Express.js)
- [ ] Rate limiting and queuing
- [ ] Session persistence (database)
- [ ] User authentication
- [ ] Docker containerization

## 📝 License

ISC License - feel free to use and modify!

## 🙌 Acknowledgments

Built with:
- [Groq SDK](https://github.com/groq/groq-js) - Fast LLM inference
- [pnpm](https://pnpm.io/) - Fast, disk space efficient package manager
- [Readline Sync](https://github.com/ans-4175/readline-sync) - Interactive CLI
- [Dotenv](https://github.com/motdotla/dotenv) - Environment management
