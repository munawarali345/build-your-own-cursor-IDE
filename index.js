import 'dotenv/config';
import Groq from "groq-sdk";
import  readlineSync from 'readline-sync';
// child_process se hum system terminal commands chala sakte hain (npm, pnpm, git, etc.)
import {exec} from 'node:child_process'  
// Node.js ka file-system module (promises version)
// Is se hum files/folders read/write kar sakte hain bina terminal ke
import fs from "fs/promises";
// Path module paths ko OS ke hisaab se safe banata hai (Windows/Linux dono ke liye)
import path from "path";

// groq client
const client = new Groq({
    apiKey: process.env.GROQ_API_KEY,
});
// ends here 

// in this we create an ReAct Agent -> Re-think Re-search and act on that
//is LLm ko hum kese ek capability de sakte he jis se ye hamare sytem per files 
// generate ker sake tools denge LLM ko 

// tools

// tool 1 get weather starts here
function getWeatherInfo(cityName) {
    return `${cityName} Has 40 Degree C`;
};
// ends here

/**
  Tool 2: executeCommand
 * Ye function user/LLM ke diye huye terminal commands ko
 * Windows PowerShell me execute karta hai
 */
function executeCommand(command) {
  // Promise is liye use kiya taake async/await ke sath kaam kare
  return new Promise((resolve, reject) => {

    // Convert Linux/Mac command chaining to PowerShell compatible
    // PowerShell uses ';' instead of '&&' for command chaining
    let windowsCommand = command
      .replace(/&&/g, ';')
      // Convert echo redirection to PowerShell New-Item
      .replace(/echo\. > (\S+)/g, 'New-Item -ItemType File -Path $1')
      // Convert Unix commands to Windows PowerShell equivalents
      .replace(/\btouch\b/g, 'New-Item -ItemType File')  // touch = create file in PowerShell
      .replace(/\bcat\b/g, 'Get-Content')    // cat = Get-Content (read file)
      .replace(/\bls\b/g, 'dir')              // ls = dir (list files)
      .replace(/\brm\b/g, 'Remove-Item')     // rm = Remove-Item (delete)
      .replace(/\bmkdir\b/g, 'mkdir')       // mkdir = mkdir
      .replace(/\bcp\b/g, 'Copy-Item')       // cp = Copy-Item
      .replace(/\bmv\b/g, 'Move-Item');      // mv = Move-Item

    // exec command ko OS shell me chala deta hai
    // yahan hum explicitly PowerShell use kar rahe hain (Windows-friendly)
    exec(windowsCommand, { shell: "powershell.exe" }, (err, stdout, stderr) => {

      // Agar command chalate waqt error aaye
      if (err) {
        // to error ko reject kar do (agent ko pata chal jaye ke fail hua)
        return reject(stderr || err.message);
      }

      // Agar command successful ho jaye
      // stdout = normal output
      // stderr = warnings/errors (agar koi ho)
      resolve(`stdout:\n${stdout}\nstderr:\n${stderr}`);
    });
  });
};

/**
 * Tool 3: writeFile
 * Ye function kisi bhi file me content likhne ke liye hai
 * (HTML, CSS, JS, JSON, etc.)
 * Ye terminal use nahi karta, direct Node.js se likhta hai (safe)
 */
async function writeFile(input) {
  // Agar input string ho to object me convert karo
  let filePath, content;
  if (typeof input === 'string') {
    try {
      const parsed = JSON.parse(input);
      filePath = parsed.filePath;
      content = parsed.content;
    } catch (e) {
      return `Error: Invalid input format. Expected JSON object with filePath and content.`;
    }
  } else {
    filePath = input.filePath;
    content = input.content;
  }

  // path.dirname(filePath) = file ka folder path nikalta hai
  // { recursive: true } = agar folder exist nahi karta to bana deta hai
  await fs.mkdir(path.dirname(filePath), { recursive: true });

  // fs.writeFile actual file me content likhta hai
  // "utf-8" encoding text files ke liye standard hai
  await fs.writeFile(filePath, content, "utf-8");

  // Agent ko ek simple success message wapas bhej dete hain
  return `Written to ${filePath}`;
}

/**
 * Tool 4: readFile
 * Ye function kisi bhi file ka content read kar ke LLM ko deta hai
 * (jaise package.json, config files, etc.)
 */
async function readFile(input) {
  // Agar input string ho to object me convert karo
  let filePath;
  if (typeof input === 'string') {
    try {
      const parsed = JSON.parse(input);
      filePath = parsed.filePath;
    } catch (e) {
      // Agar parse nahi hua to shayad seedha path bheja hai
      filePath = input;
    }
  } else {
    filePath = input.filePath;
  }

  // fs.readFile file ka content read karta hai
  // "utf-8" ka matlab hai text format me return kare
  return fs.readFile(filePath, "utf-8");
}

//is me command denge (ls) ek command he (cat) ek command he linux ki 
// to is me ek new promise return krenge jis k under ek resolve function huga or ek reject funtion huga us me is perticuler command ko execute krenge or ek fallback function call krenge jis me err huga or stdout huga or stderr huga
// tool 2 execute cammand starts here
// ye function Linux/Mac commands ko Windows commands mein convert karta hai
// function executeCommand (command) {
//    return new Promise ((resolve, reject ) => {
//       // Translate Linux/Mac commands to Windows equivalents
//       // Ye neeche diye gaye commands ko Windows ke liye convert karta hai
//       let windowsCommand = command
//          .replace(/\bcat\b/g, 'type') // cat = file ki content dikhane ke liye | type Windows mein
//          .replace(/\bls\b/g, 'dir')    // ls = folder ki files dikhane ke liye | dir Windows mein
//          .replace(/\bpwd\b/g, 'cd')    // pwd = current folder ka path dikhane ke liye
//          .replace(/\brm\b/g, 'del')    // rm = file delete karne ke liye | del Windows mein
//          .replace(/\bmkdir\b/g, 'mkdir') // mkdir = naya folder banana ke liye
//          .replace(/\brmdir\b/g, 'rmdir')  // rmdir = folder delete karne ke liye
//          .replace(/\bgrep\b/g, 'findstr')//grep = text search karne ke liye | findstr Windows mein
//          .replace(/\btouch\b/g, 'echo. >')// touch = naya empty file banana ke liye
//          .replace(/\bcp\b/g, 'copy')    // cp = file copy karne ke liye | copy Windows mein
//          .replace(/\bmv\b/g, 'move') // mv = file move ya rename karne ke liye
//          .replace(/\bclear\b/g, 'cls'); // clear = screen clear karne ke liye | cls Windows mein
      
    
//       exec(windowsCommand, function(err, stdout, stderr) {
//           // Agar .js file nahi mili, to .json try karo
//           if (err) {
//              return reject(err);
//           } else {
//              resolve(`stdout: ${stdout}\nstderr: ${stderr}`);
//           }
//       });
//    });
// }
// ends here

// for window follow this


// tools ends here

/**
 * Tools Map
 * Is object me hum apne saare tools register kar dete hain
 * taake jab LLM bole:
 *   tool = "writeFile"
 * to hum yahin se correct function call kar saken
 */
const TOOLS_MAP = {
    getWeatherInfo: getWeatherInfo, // weather tool/function
    executeCommand: executeCommand,  // terminal commands ke liye
    writeFile,      // file create/edit ke liye
    readFile,       // file read karne ke liye
};

// SystemPrompt/instructions
const SYSTEM_PROMPT = `
        you are an helpfull Ai Assistant who is designed to resolve user query.
        you work on START, THINK, ACTION, OBSERVE and OUTPUT Mode.

        In the START phase, user gives a query to you.
        the, you THINK how to resolve that query atleast 3-4 times and make sure all is clear . if there is a need to call an ACTION event with tool and input parameters.
        if there is an ACTION call , wait for the OBSERVE that is output of tool.
        based on the OBSERVE from previous step, you either output or repeat the loop.

        Rules:
           - Always wait for next step.
           - Always output a single step and wait for the next step.
           - output must be strictly JSON.
           - only call tool action from availables tools only. 
           - strictly follow the output formate in JSON
           - Never run natural language instructions directly in executeCommand.
           - Use executeCommand ONLY for system commands: mkdir, npm, pnpm, git, dev servers.
           - For simple HTML/CSS/JS projects: DO NOT use npm install. Just create files with      writeFile.
           - When creating apps, ALWAYS create complete, working code with full functionality.
           - For any app (weather, todo, calculator, etc.): include all necessary features, inputs, UI, and functionality.
           - For weather app example: include city input, weather display, temperature, conditions, humidity, wind speed, etc.
           - Use writeFile to create or edit files. Provide filePath and content.
           - Use readFile to read file content.
           - The OS is Windows, PowerShell will be used for executeCommand.

        Available Tools:
             - getWeatherInfo(city: string): string
             - executeCommand(command: string): string  
               → Executes any terminal command on the user's device using PowerShell.  
               → Can be used for npm/pnpm commands, git, project creation, running dev servers, React/Next.js setups, etc.

             - writeFile(input: { filePath: string, content: string }): string  
                → Writes content to a file at the specified path.  
                → Can create or overwrite files such as HTML, CSS, JS, React components, Next.js pages, config files, or README files.

             - readFile(filePath: string): string  
                → Reads the content of a file and returns it as a string.  
                → Useful for reading package.json, configuration files, or any other file content.

        Example:
            START: what is the weather of Karachi?
            THINK: the user is asking for the weather of karachi.
            THINK: from the available tools, I must call getWeatherInfo tool for Karachi as input.
            ACTION: call the tool getWeatherInfo(Karachi)
            OBSERVE: 39 Degree C
            THINK: the output of getWeatherInfo for the Karachi is 39 Degree C
            OUTPUT: Hey, the weather of the Karachi is 39 Degree C which is quite Hote🥵!

        Output Example:
            {"role": "user", "content": "what is the weather of Karachi?"}
            {"step": "think", "content": "the user is asking for the weather of karachi."}
            {"step": "think", "content": "from the available tools, I must call getWeatherInfo tool for Karachi as input."}
            {"step": "action", "tool": "getWeatherInfo", "input": "Karachi"}
            {"step": "Observe", "content": "39 Degree C"}
            {"step": "think", "the output of getWeatherInfo for the Karaci is 39 Degree C"}
            {"step": "output", "Hey, the weather of the Karachi is 39 Degree C which is quite Hote!"}

        Output Formate:
            {"step": "string", "tool": "string", "input": "string", "content": "string"}
`



// function me chala k dekhnge grok ki answer de ri he k ni
async function init() {
   // Automate the process
// for messages
const messages = [{role: 'system', content: SYSTEM_PROMPT}];

// user query ye user dega ten usko messages me push ker denge
    const query = readlineSync.question('>>');
    // user messages
    const userMessage = {
        role: 'user',
        content: query
    };

    // ab user k message ko message k array me append/push krenge
    messages.push(userMessage)

// while loop
while (true) {
     // ye Api caal jaa rahi he ek tra ki 
   const response = await client.chat.completions.create({
        
        model: 'llama-3.3-70b-versatile',
        response_format:{type: 'json_object'},
        messages: messages,
    });
     
    // boat ka jo b responce he usko b messages me append/push ker denge
    messages.push({role: 'assistant', content: response.choices[0].message.content});
    // ab is ko hum parse ker denge
    const parsed_response = JSON.parse(response.choices[0].message.content);
    
    // handle steps agar step think he to consol.log ker denge action he to obsevation dalna he etc ase handle kerna he 
    // first step agar wo think he to kuch ni kerna just console.log lga do k ye thinking process he or isko continue ker denge
    if (parsed_response.step && parsed_response.step === 'think'){
            console.log(`🧠: ${parsed_response.content}`);
            continue; //means wapis jao
    }

    // agar wo ek output he to loop ko just break krdo khatm kerdo
    // ye final responce he hamra to break krdo
    if (parsed_response.step && parsed_response.step === 'output'){
            console.log(`🤖: ${parsed_response.content}`);
            break; // loop khatam
    }

    // ab agar action he to ab hame yaha pehle tool ko nikalenge
    // or jub b tool call huta he to uska input b huta he wo b lenge
     if (parsed_response.step && parsed_response.step === 'action'){
           const tool = parsed_response.tool;
           const input = parsed_response.input;
    
    // ab hum kia krenge tools map me se tool ko leke aenge funtion ko call krenge input k liye or tool ki return value nikal lenge
    // tools map k under is tool k liye apne input ko call kia
         const value = await TOOLS_MAP[tool](input)
              .catch(err => `Error: ${err}`);
             console.log(`🛠: ${tool}: (${JSON.stringify(input)}): ${value}`);
        //  ab kia krenge messages me push kr denge observation bana ker
        messages.push(
            {role: 'assistant', content: JSON.stringify({step: 'observe', content: value})});
            continue; // loop restart
    };
}
};

// call init fubction
init()











// function me chala k dekhnge grok ki answer de ri he k ni
// async function init() {

//    const res = await client.chat.completions.create({
//         model: 'llama-3.3-70b-versatile',
//         messages: [
             
//             {role: 'user', content: 'Hey there!'}
//         ]
//     });

//     console.log(res.choices[0].message.content)
// };

// call init fubction
// init()