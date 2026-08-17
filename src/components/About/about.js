/* =========================================
   UPDATED ABOUT.JS
   ========================================= */
import "./about.css";

export function About() {

  setTimeout(() => {
    const aboutSection = document.getElementById("about");
    const timelineWrapper = document.querySelector(".about-horizontal-timeline-wrapper");
    
    // 1. Background Dot Grid & Floating Circles Logic
    const canvas = document.getElementById("dotGridCanvas");
    if (canvas) {
      const ctx = canvas.getContext("2d");
      let width, height;
      let dots = [];
      let backgroundCircles = [];
      
      const mouse = { x: -1000, y: -1000, targetX: -1000, targetY: -1000, active: false };
      let lastMouseMoveTime = Date.now();

      function resize() {
        const rect = aboutSection.getBoundingClientRect();
        width = canvas.width = rect.width;
        height = canvas.height = rect.height;
        initDots();
        initBackgroundCircles();
      }

      function initDots() {
        dots = [];
        const spacing = 25; 
        for (let x = 15; x < width; x += spacing) {
          for (let y = 15; y < height; y += spacing) {
            dots.push({ origX: x, origY: y, x: x, y: y, vx: 0, vy: 0 });
          }
        }
      }

      function initBackgroundCircles() {
        backgroundCircles = [
          { x: width * 0.2, y: height * 0.3, r1: 80, r2: 130, vx: 0.15, vy: 0.1, angle: 0 },
          { x: width * 0.75, y: height * 0.65, r1: 120, r2: 180, vx: -0.1, vy: -0.15, angle: 1 },
          { x: width * 0.45, y: height * 0.8, r1: 60, r2: 100, vx: 0.12, vy: -0.08, angle: 2 }
        ];
      }

      window.addEventListener("resize", resize);
      
      aboutSection.addEventListener("mousemove", (e) => {
        const rect = aboutSection.getBoundingClientRect();
        mouse.targetX = e.clientX - rect.left;
        mouse.targetY = e.clientY - rect.top;
        mouse.active = true;
        lastMouseMoveTime = Date.now();
      });

      aboutSection.addEventListener("mouseleave", () => {
        mouse.active = false;
        mouse.targetX = -1000;
        mouse.targetY = -1000;
      });

      function animate() {
        ctx.clearRect(0, 0, width, height);

        backgroundCircles.forEach(circle => {
          circle.x += circle.vx;
          circle.y += circle.vy;
          circle.angle += 0.005;

          if (circle.x < -100 || circle.x > width + 100) circle.vx *= -1;
          if (circle.y < -100 || circle.y > height + 100) circle.vy *= -1;

          ctx.strokeStyle = "rgba(155, 92, 255, 0.18)";
          ctx.lineWidth = 1.5;

          ctx.beginPath();
          ctx.arc(circle.x, circle.y, circle.r2, 0, Math.PI * 2);
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(circle.x, circle.y, circle.r1, 0, Math.PI * 2);
          ctx.stroke();

          let dotX = circle.x + Math.cos(circle.angle) * circle.r2;
          let dotY = circle.y + Math.sin(circle.angle) * circle.r2;
          ctx.fillStyle = "rgba(255, 255, 255, 0.4)";
          ctx.beginPath();
          ctx.arc(dotX, dotY, 2.5, 0, Math.PI * 2);
          ctx.fill();
        });

        mouse.x += (mouse.targetX - mouse.x) * 0.1;
        mouse.y += (mouse.targetY - mouse.y) * 0.1;

        if (Date.now() - lastMouseMoveTime > 150) {
          mouse.targetX = -1000;
          mouse.targetY = -1000;
        }

        const maxDist = 150;

        for (let i = 0; i < dots.length; i++) {
          let dot = dots[i];
          let dx = mouse.x - dot.origX;
          let dy = mouse.y - dot.origY;
          let dist = Math.sqrt(dx * dx + dy * dy);

          let targetX = dot.origX;
          let targetY = dot.origY;

          if (dist < maxDist && mouse.active) {
            let angle = Math.atan2(dy, dx);
            let force = (1 - dist / maxDist) * 35; 
            targetX -= Math.cos(angle) * force;
            targetY -= Math.sin(angle) * force;
          }

          dot.x += (targetX - dot.x) * 0.1;
          dot.y += (targetY - dot.y) * 0.1;

          ctx.fillStyle = "rgba(167, 125, 235, 0.21)";
          ctx.beginPath();
          ctx.arc(dot.x, dot.y, 2, 0, Math.PI * 2);
          ctx.fill();
        }

        requestAnimationFrame(animate);
      }

      resize();
      animate();
    }

    // Helper function for constant-width progress bars
    function createProgressBar(percentage, totalSlots = 20) {
      const filledCount = Math.round((percentage / 100) * totalSlots);
      const emptyCount = totalSlots - filledCount;
      const filledChar = "═";
      const emptyChar = "░";
      return `[${filledChar.repeat(filledCount)}${emptyChar.repeat(emptyCount)}] ${percentage}%`;
    }

    // 2. VS Code Build & View Swapping Logic
    const ideContainer = document.getElementById("ideContainer");
    const runBtn = document.getElementById("runBuildBtn");
    const outputSeq = document.getElementById("buildOutputSequence");
    const openTerminalBtn = document.getElementById("openTerminalBtn");
    const backToCodeBtn = document.getElementById("backToCodeBtn");
    const codeArea = document.getElementById("codeArea");
    const lineNumbers = document.getElementById("lineNumbers");
    const vscodeEditorBody = document.querySelector(".vscode-editor-body");
    
    const terminalHistory = document.getElementById("terminalHistory");

    let isRunningBuild = false;
    let terminalState = "waiting_name";
    let visitorName = "";

    const rawCodeText = `const build = {
  problem: "Identify a real need",
  idea: "Find a meaningful solution",

  design: {
    experience: "Simple",
    interface: "Intuitive",
    interaction: "Engaging"
  },

  development: {
    frontend: "Build",
    backend: "Connect",
    ai: true
  },

  testing: [
    "Test",
    "Improve",
    "Repeat"
  ],

  result: "Create something useful"
};`;

    function escapeHtml(str) {
      return str
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
    }

    function syntaxHighlight(text) {
      let escaped = escapeHtml(text);
      
      escaped = escaped.replace(/("[^"]*")/g, '<span class="syntax-string">$1</span>');
      escaped = escaped.replace(/\b(const)\b/g, '<span class="syntax-keyword">$1</span>');
      escaped = escaped.replace(/\b(build)\b/g, '<span class="syntax-variable">$1</span>');
      escaped = escaped.replace(/\b(problem|idea|design|experience|interface|interaction|development|frontend|backend|ai|testing|result)\b/g, '<span class="syntax-property">$1</span>');
      escaped = escaped.replace(/\b(true|false)\b/g, '<span class="syntax-boolean">$1</span>');
      escaped = escaped.replace(/(};\s*)$/, '<span class="syntax-closing">$1</span>');

      return escaped;
    }

    function typeWriterCode(callback) {
      if (!codeArea) return;
      codeArea.innerHTML = "";
      if (vscodeEditorBody) vscodeEditorBody.style.display = "flex";
      
      let charIndex = 0;
      function typeNext() {
        if (charIndex <= rawCodeText.length) {
          const currentSubstr = rawCodeText.substring(0, charIndex);
          codeArea.innerHTML = syntaxHighlight(currentSubstr);
          
          const linesCount = currentSubstr.split("\n").length;
          let lineNumStr = "";
          for (let i = 1; i <= linesCount; i++) {
            lineNumStr += i + (i < linesCount ? "\n" : "");
          }
          if (lineNumbers) lineNumbers.textContent = lineNumStr;

          charIndex++;
          setTimeout(typeNext, 15);
        } else {
          if (callback) callback();
        }
      }
      typeNext();
    }

    function switchToTerminal() {
      ideContainer.classList.remove("view-code");
      ideContainer.classList.add("view-terminal");
      if (openTerminalBtn) {
        openTerminalBtn.textContent = "OPEN VS CODE →";
      }
      
      terminalHistory.innerHTML = "";
      terminalState = "waiting_name";
      
      const introLines = [
        "aryan@portfolio ~ %",
        "> Welcome to Aryan's terminal.",
        "> Interactive session initialized.",
        "> What's your name?"
      ];

      let lineIdx = 0;
      function printNextTerminalLine() {
        if (lineIdx < introLines.length) {
          const text = introLines[lineIdx];
          if (lineIdx === 0) {
            const promptRow = document.createElement("div");
            promptRow.className = "terminal-prompt-row";
            promptRow.innerHTML = `<span class="terminal-prompt-user">aryan@portfolio ~ %</span>`;
            terminalHistory.appendChild(promptRow);
            lineIdx++;
            setTimeout(printNextTerminalLine, 300);
          } else {
            appendTerminalLineTypewriter(text, () => {
              lineIdx++;
              printNextTerminalLine();
            });
          }
        } else {
          appendActivePromptRow();
        }
      }
      printNextTerminalLine();
    }

    function appendActivePromptRow() {
      const existingActive = terminalHistory.querySelector(".active-prompt-row");
      if (existingActive) existingActive.remove();

      const promptRow = document.createElement("div");
      promptRow.className = "terminal-prompt-row active-prompt-row";
      promptRow.innerHTML = `
        <span class="terminal-prompt-user">aryan@portfolio ~ %</span>
        <input type="text" class="terminal-input" id="dynamicTerminalInput" autofocus autocomplete="off" />
      `;
      terminalHistory.appendChild(promptRow);
      terminalHistory.scrollTop = terminalHistory.scrollHeight;

      const dynamicInput = promptRow.querySelector("#dynamicTerminalInput");
      if (dynamicInput) {
        setTimeout(() => dynamicInput.focus(), 100);
        dynamicInput.addEventListener("keydown", (e) => {
          if (e.key === "Enter") {
            const val = dynamicInput.value;
            promptRow.remove();
            processCommand(val);
          }
        });
      }
    }

    function switchToCode() {
      ideContainer.classList.remove("view-terminal");
      ideContainer.classList.add("view-code");
      if (openTerminalBtn) {
        openTerminalBtn.textContent = "OPEN TERMINAL →";
      }
    }

    if (openTerminalBtn) {
      openTerminalBtn.addEventListener("click", () => {
        if (ideContainer.classList.contains("view-code")) {
          switchToTerminal();
        } else {
          switchToCode();
        }
      });
    }

    if (backToCodeBtn) {
      backToCodeBtn.addEventListener("click", () => {
        appendTerminalLineTypewriter("aryan@portfolio ~ % exit", () => {
          appendTerminalLineTypewriter("Closing session...\nReturning to build environment...", () => {
            setTimeout(() => { switchToCode(); }, 400);
          });
        });
      });
    }

    // ▶ RUN Action Sequence with ASCII Box Flowchart Output
    function triggerBuildSequence() {
      if (isRunningBuild) return;
      isRunningBuild = true;
      if (runBtn) runBtn.style.opacity = "0.5";
      
      if (vscodeEditorBody) vscodeEditorBody.style.display = "none";
      
      outputSeq.innerHTML = "";
      outputSeq.classList.add("active");

      const steps = [
        "> Initializing...",
        "> Analyzing problem...",
        "✓ Idea ready",
        "> Building experience...",
        "✓ Build complete",
        "> Running tests...",
        "✓ Tests passed",
        "> Optimizing...",
        "✓ Ready to launch"
      ];

      let stepIndex = 0;
      function runNextStep() {
        if (stepIndex < steps.length) {
          const div = document.createElement("div");
          div.className = "build-step-line";
          if (steps[stepIndex].includes("✓")) {
            div.style.color = "#27c93f";
            div.style.fontWeight = "bold";
          }
          outputSeq.appendChild(div);
          
          let charIdx = 0;
          const fullLineText = steps[stepIndex];
          function typeStepChar() {
            if (charIdx <= fullLineText.length) {
              div.textContent = fullLineText.substring(0, charIdx);
              charIdx++;
              setTimeout(typeStepChar, 10);
            } else {
              outputSeq.scrollTop = outputSeq.scrollHeight;
              stepIndex++;
              setTimeout(runNextStep, 200);
            }
          }
          typeStepChar();
        } else {
          setTimeout(() => {
            outputSeq.innerHTML = "";

            const flowLines = [
              "┌─────────┐",
              "│ PROBLEM │",
              "└────┬────┘",
              "     ↓",
              "┌─────────┐",
              "│  IDEA   │",
              "└────┬────┘",
              "     ↓",
              "┌─────────┐",
              "│ DESIGN  │",
              "└────┬────┘",
              "     ↓",
              "┌─────────┐",
              "│  BUILD  │",
              "└────┬────┘",
              "     ↓",
              "┌─────────┐",
              "│   AI    │",
              "└────┬────┘",
              "     ↓",
              "┌─────────┐",
              "│  TEST   │",
              "└────┬────┘",
              "     ↓",
              "✓ READY"
            ];

            let flowIdx = 0;
            function printFlowStep() {
              if (flowIdx < flowLines.length) {
                const fDiv = document.createElement("div");
                fDiv.className = "build-step-line";
                fDiv.style.fontFamily = "monospace";
                fDiv.style.lineHeight = "1.2";
                if (flowLines[flowIdx].includes("✓")) {
                  fDiv.style.color = "#27c93f";
                  fDiv.style.fontWeight = "bold";
                }
                outputSeq.appendChild(fDiv);
                
                fDiv.textContent = flowLines[flowIdx];
                outputSeq.scrollTop = outputSeq.scrollHeight;
                flowIdx++;
                setTimeout(printFlowStep, 80);

              } else {
                setTimeout(() => {
                  outputSeq.classList.remove("active");
                  outputSeq.innerHTML = "";
                  if (runBtn) runBtn.style.opacity = "1";
                  isRunningBuild = false;
                  
                  typeWriterCode();
                }, 2500);
              }
            }
            printFlowStep();

          }, 400);
        }
      }
      runNextStep();
    }

    if (runBtn) {
      runBtn.addEventListener("click", () => {
        if (isRunningBuild) return;
        triggerBuildSequence();
      });
    }

    function appendTerminalLineTypewriter(text, callback) {
      const line = document.createElement("div");
      line.className = "terminal-line";
      terminalHistory.appendChild(line);
      
      let charIdx = 0;
      function typeChar() {
        if (charIdx <= text.length) {
          line.textContent = text.substring(0, charIdx);
          charIdx++;
          terminalHistory.scrollTop = terminalHistory.scrollHeight;
          setTimeout(typeChar, 10);
        } else {
          if (callback) callback();
        }
      }
      typeChar();
    }

    function processCommand(cmd) {
      const trimmed = cmd.trim();
      const userCmdRow = document.createElement("div");
      userCmdRow.className = "terminal-prompt-row";
      userCmdRow.innerHTML = `<span class="terminal-prompt-user">aryan@portfolio ~ %</span> <span style="color:#ffffff;">${escapeHtml(trimmed)}</span>`;
      terminalHistory.appendChild(userCmdRow);

      if (terminalState === "waiting_name") {
        visitorName = trimmed || "Visitor";
        appendTerminalLineTypewriter(`> Hi, ${visitorName}!\n> Nice to meet you.\n> Welcome to my interactive terminal.\n> You can explore my work or try a command.`, () => {
          terminalState = "normal";
          showHelpList();
          appendActivePromptRow();
        });
        return;
      }

      if (terminalState === "waiting_feedback") {
        appendTerminalLineTypewriter(`> Feedback received ✓\n> Thanks for helping improve the experience.`, () => {
          terminalState = "normal";
          appendActivePromptRow();
        });
        return;
      }

      switch (trimmed.toLowerCase()) {
        case "help":
          showHelpList();
          break;
        case "projects":
          appendTerminalLineTypewriter(`\n/projects\n\n01  HeritageLens\n    AR + AI Heritage Experience\n    status: ${createProgressBar(25)}\n\n02  FITusion\n    Fitness & Interactive Web\n    Frontend     ██████████  100%\n    AI Integration ██████████  100%\n    Backend      ░░░░░░░░░░    0%\n\n    Overall      ${createProgressBar(80)}\n\n    STATUS: ACTIVE\n    > Improving UI/UX\n    > Backend integration planned\n\n03  BMW Landing Page\n    High-Performance Automotive UI\n    status: ${createProgressBar(100)}\n`, () => {
            const projLink = document.createElement("div");
            projLink.className = "terminal-clickable-link";
            projLink.innerHTML = "[ VIEW PROJECTS → ]";
            projLink.addEventListener("click", () => {
              const projectsSec = document.getElementById("projects") || document.querySelector(".projects");
              if (projectsSec) projectsSec.scrollIntoView({ behavior: "smooth" });
            });
            terminalHistory.appendChild(projLink);

            const moreLink = document.createElement("div");
            moreLink.style.marginTop = "8px";
            moreLink.innerHTML = `<a href="https://github.com/aus585" target="_blank" class="terminal-clickable-link" style="text-decoration: underline;">[ MORE (GITHUB) → ]</a>`;
            terminalHistory.appendChild(moreLink);

            appendActivePromptRow();
          });
          break;
        case "status":
          appendTerminalLineTypewriter(`\nSYSTEM STATUS\n────────────────────\n\nlearning       ACTIVE\nbuilding       ACTIVE\nexperimenting  ACTIVE\n\nCURRENT FOCUS\n> Web Development\n> AI / ML\n> Data Analytics\n\nSTATUS: BUILDING`, () => {
            appendActivePromptRow();
          });
          break;
        case "feedback":
          terminalState = "waiting_feedback";
          appendTerminalLineTypewriter(`\n> You're part of the experience now.\n\n> Have a suggestion, idea,\n> or something you'd like to see improved?\n`, () => {
            appendActivePromptRow();
          });
          break;
        case "contact":
          appendTerminalLineTypewriter(`\nCOLLABORATION.INIT()\n\n> Have an idea?\n> Have a project?\n> Let's build something.\n`, () => {
            const contactLink = document.createElement("div");
            contactLink.className = "terminal-clickable-link";
            contactLink.innerHTML = "[ START A CONVERSATION → ]";
            contactLink.addEventListener("click", () => {
              const contactSec = document.getElementById("contact") || document.querySelector(".contact");
              if (contactSec) contactSec.scrollIntoView({ behavior: "smooth" });
            });
            terminalHistory.appendChild(contactLink);
            appendActivePromptRow();
          });
          break;
        case "exit":
          appendTerminalLineTypewriter("Closing session...\nReturning to build environment...", () => {
            setTimeout(() => { switchToCode(); }, 400);
          });
          return;
        case "surprise":
          appendTerminalLineTypewriter(`\n> Searching for something unexpected...\n\n> You found it. 👀\n\n> Good portfolios are viewed.\n> Great ones are explored.\n`, () => {
            appendActivePromptRow();
          });
          break;
        case "":
          appendActivePromptRow();
          break;
        default:
          appendTerminalLineTypewriter(`zsh: command not found: ${trimmed}. Type 'help' for available commands.`, () => {
            appendActivePromptRow();
          });
      }
    }

    function showHelpList() {
      appendTerminalLineTypewriter(`\nAvailable commands:\n\nprojects   → Explore my work\nstatus     → Current focus\nfeedback   → Leave a suggestion\ncontact    → Let's connect\nexit       → Back to code\n`);
    }

    if (aboutSection) {
        const aboutObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    aboutSection.classList.add("active");
                    setTimeout(() => { typeWriterCode(); }, 400);
                    aboutObserver.disconnect();
                }
            });
        }, { threshold: 0.10 });
        
        aboutObserver.observe(aboutSection);
    }

    if (timelineWrapper) {
        const timelineObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    timelineWrapper.classList.add("timeline-active");
                    timelineObserver.disconnect();
                }
            });
        }, { 
            threshold: 0.20,
            rootMargin: "0px 0px -50px 0px"
        });
        
        timelineObserver.observe(timelineWrapper);
    }
  }, 100);
  
  return `
    <section class="about" id="about">
      <canvas class="about-bg-dots" id="dotGridCanvas"></canvas>

      <div class="about-container">
        <div class="about-left">
          <p class="about-tag">ABOUT ME</p>
          <h2 class="about-title">Who I Am</h2>
          <p class="about-description">
            I'm a Computer Science student passionate about building modern, interactive, and user-focused digital experiences. I enjoy transforming ideas into functional applications by combining clean code, thoughtful design, and problem-solving. While web development is my primary focus, I'm continuously expanding my knowledge in Data Analytics, Artificial Intelligence, and Machine Learning to better understand how data and intelligent systems can create smarter, real-world solutions. With every project, I strive to build applications that are responsive, intuitive, scalable, and visually engaging while continuously learning, improving, and growing as a developer.
          </p>

          <div class="about-cards-carousel">
            <div class="about-cards-track">
              <div class="about-mini-card">
                <div class="about-card-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M12 2a10 10 0 0 0-10 10c0 5.523 4.477 10 10 10s10-4.477 10-10A10 10 0 0 0 12 2zm0 16a6 6 0 1 1 0-12 6 6 0 0 1 0 12z"/>
                    <path d="M12 8v4l3 3"/>
                  </svg>
                </div>
                <h3>Continuous Learning</h3>
                <p>Always learning, improving, and embracing new technologies.</p>
              </div>

              <div class="about-mini-card">
                <div class="about-card-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                    <circle cx="9" cy="7" r="4"/>
                    <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
                    <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                  </svg>
                </div>
                <h3>Teamwork</h3>
                <p>Collaborating effectively to achieve shared goals.</p>
              </div>

              <div class="about-mini-card">
                <div class="about-card-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
                  </svg>
                </div>
                <h3>Growth Mindset</h3>
                <p>Embracing challenges, feedback, and continuous improvement.</p>
              </div>

              <div class="about-mini-card">
                <div class="about-card-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                  </svg>
                </div>
                <h3>Communication</h3>
                <p>Sharing ideas clearly and working effectively with others.</p>
              </div>

              <div class="about-mini-card">
                <div class="about-card-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <circle cx="12" cy="12" r="10"/>
                    <polyline points="12 6 12 12 16 14"/>
                  </svg>
                </div>
                <h3>Time Management</h3>
                <p>Prioritizing tasks and delivering work efficiently.</p>
              </div>

              <!-- Duplicate for seamless loop -->
              <div class="about-mini-card">
                <div class="about-card-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M12 2a10 10 0 0 0-10 10c0 5.523 4.477 10 10 10s10-4.477 10-10A10 10 0 0 0 12 2zm0 16a6 6 0 1 1 0-12 6 6 0 0 1 0 12z"/>
                    <path d="M12 8v4l3 3"/>
                  </svg>
                </div>
                <h3>Continuous Learning</h3>
                <p>Always learning, improving, and embracing new technologies.</p>
              </div>

              <div class="about-mini-card">
                <div class="about-card-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                    <circle cx="9" cy="7" r="4"/>
                    <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
                    <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                  </svg>
                </div>
                <h3>Teamwork</h3>
                <p>Collaborating effectively to achieve shared goals.</p>
              </div>

              <div class="about-mini-card">
                <div class="about-card-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
                  </svg>
                </div>
                <h3>Growth Mindset</h3>
                <p>Embracing challenges, feedback, and continuous improvement.</p>
              </div>

              <div class="about-mini-card">
                <div class="about-card-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                  </svg>
                </div>
                <h3>Communication</h3>
                <p>Sharing ideas clearly and working effectively with others.</p>
              </div>

              <div class="about-mini-card">
                <div class="about-card-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <circle cx="12" cy="12" r="10"/>
                    <polyline points="12 6 12 12 16 14"/>
                  </svg>
                </div>
                <h3>Time Management</h3>
                <p>Prioritizing tasks and delivering work efficiently.</p>
              </div>
            </div>
          </div>
        </div>

        <div class="about-right">
          <div class="ide-switcher-wrapper">
            <div class="ide-card-container view-code" id="ideContainer">
              
              <!-- VS CODE VIEW -->
              <div class="vscode-view">
                <div class="ide-header">
                  <div class="ide-dots">
                    <span class="ide-dot red"></span>
                    <span class="ide-dot yellow"></span>
                    <span class="ide-dot green"></span>
                  </div>
                  <div class="ide-title-tab">aryan-portfolio-vs code</div>
                  <button class="ide-action-btn-green" id="runBuildBtn">▶ RUN</button>
                </div>

                <div class="vscode-editor-body">
                  <div class="vscode-line-numbers" id="lineNumbers">1</div>
                  <div class="vscode-code-area" id="codeArea"></div>
                </div>

                <div class="build-output-sequence" id="buildOutputSequence"></div>
              </div>

              <!-- TERMINAL VIEW -->
              <div class="terminal-view">
                <div class="ide-header">
                  <div class="ide-dots">
                    <span class="ide-dot red"></span>
                    <span class="ide-dot yellow"></span>
                    <span class="ide-dot green"></span>
                  </div>
                  <div class="ide-title-tab">bash — 80x24</div>
                  <button class="ide-action-btn" id="backToCodeBtn">← BACK TO CODE</button>
                </div>

                <div class="terminal-history" id="terminalHistory"></div>
              </div>

            </div>
          </div>

          <div class="ide-switch-footer">
            <button class="switch-trigger-btn" id="openTerminalBtn">OPEN TERMINAL →</button>
          </div>
        </div>
      </div>

      <!-- TIMELINE -->
      <div class="about-horizontal-timeline-wrapper">
        <h3 class="timeline-section-title">MY GROWTH JOURNEY</h3>
        <p class="timeline-section-subtitle">
          Every step reflects a story of learning, collaboration, creativity and continuous growth shaping who I am today and inspiring who I strive to become.
        </p>

        <div class="horizontal-timeline-container">
          <div class="timeline-axis-line"></div>
          <div class="horizontal-timeline-items">
            <!-- Chapter 1 -->
            <div class="horizontal-timeline-item top-node">
              <div class="timeline-content-block">
                <div class="timeline-chapter-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>
                </div>
                <div class="timeline-date">Chapter 1</div>
                <h4 class="timeline-item-title">Where It All Began</h4>
                <p class="timeline-item-desc">Starting my journey in Computer Science by building a foundation in programming, problem-solving, data structures, and computational thinking.</p>
              </div>
              <div class="timeline-interactive-dot"><span class="inner-glowing-dot"></span></div>
            </div>

            <!-- Chapter 2 -->
            <div class="horizontal-timeline-item bottom-node">
              <div class="timeline-interactive-dot"><span class="inner-glowing-dot"></span></div>
              <div class="timeline-content-block">
                <div class="timeline-chapter-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>
                </div>
                <div class="timeline-date">Chapter 2</div>
                <h4 class="timeline-item-title">Creativity Meets Code</h4>
                <p class="timeline-item-desc">Exploring frontend development and UI/UX, working with HTML, CSS, JavaScript, and responsive design to turn ideas into engaging digital experiences.</p>
              </div>
            </div>

            <!-- Chapter 3 -->
            <div class="horizontal-timeline-item top-node">
              <div class="timeline-content-block">
                <div class="timeline-chapter-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>
                </div>
                <div class="timeline-date">Chapter 3</div>
                <h4 class="timeline-item-title">Learning Together</h4>
                <p class="timeline-item-desc">Building collaborative projects with Git and GitHub, learning version control, development workflows, debugging, and how to build better solutions as a team.</p>
              </div>
              <div class="timeline-interactive-dot"><span class="inner-glowing-dot"></span></div>
            </div>

            <!-- Chapter 4 -->
            <div class="horizontal-timeline-item bottom-node">
              <div class="timeline-interactive-dot"><span class="inner-glowing-dot"></span></div>
              <div class="timeline-content-block">
                <div class="timeline-chapter-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2z"/></svg>
                </div>
                <div class="timeline-date">Chapter 4</div>
                <h4 class="timeline-item-title">Leading with Purpose</h4>
                <p class="timeline-item-desc">Taking the lead during Smart India Hackathon, combining problem-solving, development, teamwork, and rapid prototyping to turn an idea into a working solution.</p>
              </div>
            </div>

            <!-- Chapter 5 -->
            <div class="horizontal-timeline-item top-node">
              <div class="timeline-content-block">
                <div class="timeline-chapter-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>
                </div>
                <div class="timeline-date">Chapter 5</div>
                <h4 class="timeline-item-title">Turning Knowledge into Experience</h4>
                <p class="timeline-item-desc">Applying my web development skills in an internship, working with real-world development practices and understanding how applications move from ideas to usable products.</p>
              </div>
              <div class="timeline-interactive-dot"><span class="inner-glowing-dot"></span></div>
            </div>

            <!-- Chapter 6 -->
            <div class="horizontal-timeline-item bottom-node">
              <div class="timeline-interactive-dot"><span class="inner-glowing-dot"></span></div>
              <div class="timeline-content-block">
                <div class="timeline-chapter-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2a10 10 0 0 1 7.54 16.54"/><path d="M12 2v10l4.5 4.5"/><circle cx="12" cy="12" r="10"/></svg>
                </div>
                <div class="timeline-date">Chapter 6</div>
                <h4 class="timeline-item-title">Building Beyond the Classroom</h4>
                <p class="timeline-item-desc">Developing AI-powered projects that combine web technologies with intelligent systems to solve practical problems and create more interactive user experiences.</p>
              </div>
            </div>

            <!-- Chapter 7 -->
            <div class="horizontal-timeline-item top-node">
              <div class="timeline-content-block">
                <div class="timeline-chapter-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>
                </div>
                <div class="timeline-date">Chapter 7</div>
                <h4 class="timeline-item-title">Expanding the Stack</h4>
                <p class="timeline-item-desc">Continuously building my skills across Full-Stack Development, Data Analytics, AI, and Machine Learning while exploring new technologies and development approaches.</p>
              </div>
              <div class="timeline-interactive-dot"><span class="inner-glowing-dot"></span></div>
            </div>

            <!-- Chapter 8 -->
            <div class="horizontal-timeline-item bottom-node">
              <div class="timeline-interactive-dot"><span class="inner-glowing-dot"></span></div>
              <div class="timeline-content-block">
                <div class="timeline-chapter-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                </div>
                <div class="timeline-date">Chapter 8</div>
                <h4 class="timeline-item-title">The Story Continues...</h4>
                <p class="timeline-item-desc">From writing my first lines of code to building full applications and AI-powered solutions, I’m still learning, building, and pushing toward becoming a stronger software developer.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}
