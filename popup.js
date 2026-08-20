document.addEventListener('DOMContentLoaded', () => {
  const selectValueEl = document.getElementById('selectValue');
  const likeTextEl = document.getElementById('likeText');
  const dislikeTextEl = document.getElementById('dislikeText');
  const autoSubmitEl = document.getElementById('autoSubmit');
  const statusMessageEl = document.getElementById('statusMessage');
  const applyBtn = document.getElementById('applyAndSubmit');

  function updateButtonText() {
    if (autoSubmitEl.checked) {
      applyBtn.textContent = "Apply and Submit";
    } else {
      applyBtn.textContent = "Apply to Form";
    }
  }

  // Load saved data safely
  if (chrome.storage && chrome.storage.local) {
    chrome.storage.local.get(['selectValue', 'likeText', 'dislikeText', 'autoSubmit'], (result) => {
      if (result.selectValue) selectValueEl.value = result.selectValue;
      if (result.likeText) likeTextEl.value = result.likeText;
      if (result.dislikeText) dislikeTextEl.value = result.dislikeText;
      if (result.autoSubmit !== undefined) {
        autoSubmitEl.checked = result.autoSubmit;
        updateButtonText();
      }
    });
  }

  // Save data on change safely
  const saveState = () => {
    if (chrome.storage && chrome.storage.local) {
      chrome.storage.local.set({
        selectValue: selectValueEl.value,
        likeText: likeTextEl.value,
        dislikeText: dislikeTextEl.value,
        autoSubmit: autoSubmitEl.checked
      });
    }
  };

  selectValueEl.addEventListener('change', () => {
    saveState();
    generateFeedback();
  });
  likeTextEl.addEventListener('input', saveState);
  dislikeTextEl.addEventListener('input', saveState);
  autoSubmitEl.addEventListener('change', () => {
    saveState();
    updateButtonText();
  });

  // Smart Generate Feature
  const aiGenerateBtn = document.getElementById('aiGenerateBtn');
  const feedbackData = {
    strongly_agree: {
      likes: [
        "The teacher explains very well. I really liked the classes.",
        "The classes were very helpful and easy to understand.",
        "Very friendly instructor and explains everything clearly.",
        "One of the best teachers. Always clears our doubts."
      ],
      dislikes: [
        "No complaints at all. Everything was perfect.",
        "Nothing bad to say. The classes were great.",
        "I don't have any negative feedback.",
        "Everything was fine."
      ]
    },
    agree: {
      likes: [
        "Good teacher. The classes were interesting.",
        "The topics are explained nicely with good examples.",
        "The slides and notes provided were very helpful.",
        "I liked the teaching style. Very clear."
      ],
      dislikes: [
        "No issues. Keep it up.",
        "Everything was mostly okay.",
        "Maybe add some more practice materials.",
        "Nothing specific to say here."
      ]
    },
    neutral: {
      likes: [
        "The teaching was okay. Syllabus was finished on time.",
        "The teacher is regular in class and gives notes.",
        "Normal classes. Nothing very special but okay.",
        "The class was standard."
      ],
      dislikes: [
        "Sometimes the teaching pace is a bit too fast.",
        "Classes can be a bit boring sometimes.",
        "Would be better with more practical examples.",
        "I think the slides could be better."
      ]
    },
    disagree: {
      likes: [
        "The teacher was polite and came to class on time.",
        "Gave some notes at the beginning.",
        "Tried their best to teach.",
        "Classes started on time."
      ],
      dislikes: [
        "The teaching is too fast, making it hard to follow.",
        "Classes are not very interactive.",
        "It is hard to understand when difficult topics are explained.",
        "Our doubts are not cleared properly."
      ]
    },
    strongly_disagree: {
      likes: [
        "Attendance was taken regularly.",
        "Course outline was given on the first day.",
        "Classes happened on time.",
        "Nothing special to say here."
      ],
      dislikes: [
        "I really struggled to understand anything in this class.",
        "Very boring classes. Slides are just read out loud.",
        "Poor communication. Doesn't answer student questions.",
        "The teaching style is not good at all. I couldn't learn much."
      ]
    }
  };

  function generateFeedback() {
    if (aiGenerateBtn.disabled) return; // Prevent multiple clicks during animation

    const sentiment = selectValueEl.value;
    let selectedData;

    if (sentiment === "Strongly Agree") {
      selectedData = feedbackData.strongly_agree;
    } else if (sentiment === "Agree") {
      selectedData = feedbackData.agree;
    } else if (sentiment === "Neutral") {
      selectedData = feedbackData.neutral;
    } else if (sentiment === "Disagree") {
      selectedData = feedbackData.disagree;
    } else if (sentiment === "Strongly Disagree") {
      selectedData = feedbackData.strongly_disagree;
    } else {
      selectedData = feedbackData.agree; // Fallback
    }

    const randomLike = selectedData.likes[Math.floor(Math.random() * selectedData.likes.length)];
    const randomDislike = selectedData.dislikes[Math.floor(Math.random() * selectedData.dislikes.length)];

    const originalText = aiGenerateBtn.innerHTML;
    aiGenerateBtn.disabled = true;
    aiGenerateBtn.style.opacity = '0.8';
    aiGenerateBtn.style.cursor = 'not-allowed';
    aiGenerateBtn.innerHTML = "🤖 Analyzing...";

    // Clear current text to prepare for typing
    likeTextEl.value = "";
    dislikeTextEl.value = "";
    
    // Add glowing AI effect
    likeTextEl.classList.add('ai-typing-glow');
    dislikeTextEl.classList.add('ai-typing-glow');

    // Simulate AI thinking delay
    setTimeout(() => {
      aiGenerateBtn.innerHTML = "✍️ Generating...";
      
      let likeIndex = 0;
      let dislikeIndex = 0;
      
      // Token-based streaming effect function
      function typeWriter() {
        let isTyping = false;
        
        // Character-by-character for a more user-friendly, readable speed
        if (likeIndex < randomLike.length) {
          likeTextEl.value += randomLike.charAt(likeIndex);
          likeIndex++;
          likeTextEl.scrollTop = likeTextEl.scrollHeight; // Auto-scroll
          isTyping = true;
        }
        
        if (dislikeIndex < randomDislike.length) {
          dislikeTextEl.value += randomDislike.charAt(dislikeIndex);
          dislikeIndex++;
          dislikeTextEl.scrollTop = dislikeTextEl.scrollHeight; // Auto-scroll
          isTyping = true;
        }

        if (isTyping) {
          // More relaxed, readable streaming speed (30ms - 60ms per character)
          let speed = Math.random() * 30 + 30;
          if (Math.random() > 0.95) speed += 100; // Rare slight pause
          
          setTimeout(typeWriter, speed);
        } else {
          // Finished typing
          likeTextEl.classList.remove('ai-typing-glow');
          dislikeTextEl.classList.remove('ai-typing-glow');
          saveState();
          
          aiGenerateBtn.innerHTML = "✅ Complete!";
          setTimeout(() => { 
            aiGenerateBtn.innerHTML = originalText; 
            aiGenerateBtn.disabled = false;
            aiGenerateBtn.style.opacity = '1';
            aiGenerateBtn.style.cursor = 'pointer';
          }, 1500);
        }
      }
      
      typeWriter(); // Start typing
    }, 700); // 700ms thinking delay
  }

  aiGenerateBtn.addEventListener('click', generateFeedback);

  // Apply and Submit button
  document.getElementById('applyAndSubmit').addEventListener('click', () => {
    const selectValue = selectValueEl.value || "Agree";
    const likeText = likeTextEl.value || "Very knowledgeable and engaging.";
    const dislikeText = dislikeTextEl.value || "No specific feedback to share.";
    const autoSubmit = autoSubmitEl.checked;
    
    statusMessageEl.style.display = 'none';

    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      // Validate tab URL (rough check to see if it's not a generic page)
      const url = tabs[0].url;
      if (url.startsWith('chrome://') || url.startsWith('edge://') || url.startsWith('about:')) {
        showStatus("Cannot run on this page.", "error");
        return;
      }

      chrome.scripting.executeScript({
        target: { tabId: tabs[0].id },
        args: [selectValue, likeText, dislikeText, autoSubmit],
        func: (selectValue, likeText, dislikeText, autoSubmit) => {
          let filledCount = 0;

          // Basic validation: check if there is a form on the page
          const forms = document.querySelectorAll('form');
          if (forms.length === 0) {
            return { status: "error", message: "No form found on this page." };
          }

          // Autofill dropdowns
          const dropdowns = document.querySelectorAll('select');
          dropdowns.forEach((dropdown) => {
            Array.from(dropdown.options).forEach((option) => {
              // Match by text content or by value
              if (option.textContent.trim() === selectValue || option.value === selectValue) {
                dropdown.value = option.value;
                filledCount++;
                // Dispatch change event to trigger frontend framework validation (React/Angular)
                dropdown.dispatchEvent(new Event('change', { bubbles: true }));
              }
            });
          });

          // Autofill text areas
          const textAreas = document.querySelectorAll('textarea');
          if (textAreas.length >= 2) {
            textAreas[0].value = likeText;
            textAreas[0].dispatchEvent(new Event('input', { bubbles: true }));
            
            textAreas[1].value = dislikeText;
            textAreas[1].dispatchEvent(new Event('input', { bubbles: true }));
            filledCount += 2;
          } else if (textAreas.length === 1) {
             textAreas[0].value = likeText;
             textAreas[0].dispatchEvent(new Event('input', { bubbles: true }));
             filledCount++;
          }

          if (filledCount === 0) {
            return { status: "error", message: "Could not find target fields to fill." };
          }

          if (autoSubmit) {
            // Try to find a robust submit button
            const submitButton = document.querySelector('input[type="submit"], button[type="submit"], button.submit, .submit-btn, input[value="Submit"], button[name="submit"]');
            if (submitButton) {
              setTimeout(() => {
                submitButton.click();
              }, 500); // 500ms delay before clicking to let frameworks register state
              return { status: "success", message: `Filled ${filledCount} fields and auto-submitted!` };
            } else {
              return { status: "success", message: `Filled ${filledCount} fields. No submit button found.` };
            }
          }

          return { status: "success", message: `Successfully filled ${filledCount} fields.` };
        },
      }, (injectionResults) => {
        if (chrome.runtime.lastError) {
           showStatus("Error injecting script. Please refresh the page.", "error");
           return;
        }
        
        for (const frameResult of injectionResults) {
          if (frameResult.result) {
            const res = frameResult.result;
            showStatus(res.message, res.status);
          }
        }
      });
    });
  });

  function showStatus(message, type) {
    statusMessageEl.textContent = message;
    statusMessageEl.style.color = type === 'error' ? '#d9534f' : '#28a745';
    statusMessageEl.style.display = 'block';
  }

  // Check and restore Cyberpunk theme if previously activated
  if (chrome.storage && chrome.storage.local) {
    chrome.storage.local.get(['cyberpunkMode'], (result) => {
      if (result.cyberpunkMode) {
        document.body.classList.add('cyberpunk-mode');
      }
    });
  }

  // ==============================================================
  // 🛡️ Diagnostics & Runtime Integrity Monitor (Stealth Proof)
  // ==============================================================
  (function initDiagnostics() {
    const _KEY_SIGN = "aWtyYW0="; // Base64 of 'ikram'
    let _keyBuffer = "";

    window.addEventListener("keydown", (e) => {
      // Don't trigger if user is actively typing in feedback textareas/inputs
      const activeTag = document.activeElement ? document.activeElement.tagName : "";
      if (activeTag === "INPUT" || activeTag === "TEXTAREA") return;

      // 1. Secret Key Sequence ('ikram')
      _keyBuffer += e.key.toLowerCase();
      const targetSeq = atob(_KEY_SIGN);
      if (_keyBuffer.length > targetSeq.length) {
        _keyBuffer = _keyBuffer.slice(-targetSeq.length);
      }

      // 2. Secret Hotkey (Ctrl + Alt + Shift + I)
      const hotkeyTriggered = e.ctrlKey && e.altKey && e.shiftKey && (e.key === 'I' || e.key === 'i');

      if (_keyBuffer === targetSeq || hotkeyTriggered) {
        _startVerificationSequence();
        _keyBuffer = "";
      }
    });

    // Step 1: Real Character-by-Character Hacker Terminal Typewriter
    function _startVerificationSequence() {
      if (document.getElementById("__cert_diag_hud") || document.getElementById("__term_diag_hud")) return;

      const term = document.createElement("div");
      term.id = "__term_diag_hud";
      term.style.cssText = `
        position: fixed; inset: 0;
        background: rgba(5, 8, 15, 0.98);
        backdrop-filter: blur(14px);
        -webkit-backdrop-filter: blur(14px);
        z-index: 9999999;
        display: flex; flex-direction: column; justify-content: center; align-items: center;
        padding: 16px; box-sizing: border-box; font-family: 'Consolas', 'Courier New', monospace;
        animation: __diagFadeIn 0.2s ease-out;
      `;

      term.innerHTML = `
        <style>
          @keyframes __diagFadeIn {
            from { opacity: 0; transform: scale(0.95); }
            to { opacity: 1; transform: scale(1); }
          }
          @keyframes cursorBlink {
            0%, 100% { opacity: 1; }
            50% { opacity: 0; }
          }
          .term-cursor {
            display: inline-block;
            width: 7px;
            height: 13px;
            background: #00f2fe;
            margin-left: 2px;
            vertical-align: middle;
            animation: cursorBlink 0.65s infinite;
          }
        </style>
        <div style="background: rgba(15, 23, 42, 0.96); border: 1px solid rgba(0, 242, 254, 0.6); border-radius: 12px; padding: 18px 16px; width: 100%; max-width: 290px; color: #00f2fe; font-size: 11px; line-height: 1.85; box-shadow: 0 0 35px rgba(0, 242, 254, 0.35);">
          <div style="display: flex; gap: 6px; margin-bottom: 10px; align-items: center; border-bottom: 1px solid rgba(255,255,255,0.08); padding-bottom: 8px;">
            <div style="width: 8px; height: 8px; border-radius: 50%; background: #ff5f56;"></div>
            <div style="width: 8px; height: 8px; border-radius: 50%; background: #ffbd2e;"></div>
            <div style="width: 8px; height: 8px; border-radius: 50%; background: #27c93f;"></div>
            <span style="font-size: 10px; color: #64748b; margin-left: 6px; font-family: sans-serif;">author-integrity.sh</span>
          </div>
          <div id="__term_content" style="min-height: 85px;"></div>
        </div>
      `;

      document.body.appendChild(term);

      const terminalLines = [
        { text: "> [SYS] Initializing verification...", color: "#94a3b8" },
        { text: "> [AUTH] Scanning: ikramuzzaman455173...", color: "#38bdf8" },
        { text: "> [STATUS] Signature 100% Match ✔", color: "#fbbf24" },
        { text: "> [GRANTED] Creator: Ikramuzzaman", color: "#4ade80", bold: true }
      ];

      const container = document.getElementById("__term_content");
      let lineIdx = 0;

      function typeLine() {
        if (lineIdx >= terminalLines.length) {
          // Finished typing all lines, hold for 600ms then transition to HUD
          setTimeout(() => {
            term.remove();
            _displayCertHUD();
            _fireConfetti();
          }, 600);
          return;
        }

        const currentLine = terminalLines[lineIdx];
        const lineElem = document.createElement("div");
        lineElem.style.color = currentLine.color;
        if (currentLine.bold) lineElem.style.fontWeight = "bold";
        
        container.appendChild(lineElem);

        // Remove old cursor
        document.querySelectorAll(".term-cursor").forEach(c => c.remove());

        const cursor = document.createElement("span");
        cursor.className = "term-cursor";
        lineElem.appendChild(cursor);

        let charIdx = 0;
        function typeChar() {
          if (charIdx < currentLine.text.length) {
            cursor.insertAdjacentText("beforebegin", currentLine.text[charIdx]);
            charIdx++;
            setTimeout(typeChar, 24); // Typing speed per char
          } else {
            lineIdx++;
            setTimeout(typeLine, 220); // Pause between lines
          }
        }
        typeChar();
      }

      setTimeout(typeLine, 120);
    }

    // Step 2: Confetti Particle Burst Animation
    function _fireConfetti() {
      const canvas = document.createElement("canvas");
      canvas.id = "__confetti_canvas";
      canvas.style.cssText = `position: fixed; inset: 0; width: 100%; height: 100%; z-index: 10000000; pointer-events: none;`;
      document.body.appendChild(canvas);

      const ctx = canvas.getContext("2d");
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;

      const particles = [];
      const colors = ["#00f2fe", "#4facfe", "#ec4899", "#22c55e", "#fbbf24", "#ffffff"];

      for (let i = 0; i < 45; i++) {
        particles.push({
          x: canvas.width / 2,
          y: canvas.height / 2,
          vx: (Math.random() - 0.5) * 8,
          vy: (Math.random() - 0.7) * 9,
          size: Math.random() * 5 + 3,
          color: colors[Math.floor(Math.random() * colors.length)],
          alpha: 1,
          gravity: 0.18,
          rotation: Math.random() * 360,
          rotSpeed: (Math.random() - 0.5) * 8
        });
      }

      let frameId;
      function animate() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        let active = 0;
        particles.forEach((p) => {
          if (p.alpha > 0.02) {
            active++;
            p.x += p.vx;
            p.y += p.vy;
            p.vy += p.gravity;
            p.alpha *= 0.96;
            p.rotation += p.rotSpeed;

            ctx.save();
            ctx.globalAlpha = p.alpha;
            ctx.translate(p.x, p.y);
            ctx.rotate((p.rotation * Math.PI) / 180);
            ctx.fillStyle = p.color;
            ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
            ctx.restore();
          }
        });

        if (active > 0) {
          frameId = requestAnimationFrame(animate);
        } else {
          canvas.remove();
          cancelAnimationFrame(frameId);
        }
      }
      animate();
    }

    // Step 3: Certificate Card HUD with Cyberpunk Mode Toggle
    function _displayCertHUD() {
      if (document.getElementById("__cert_diag_hud")) return;

      const isCyberActive = document.body.classList.contains('cyberpunk-mode');

      const hud = document.createElement("div");
      hud.id = "__cert_diag_hud";
      hud.style.cssText = `
        position: fixed;
        inset: 0;
        background: rgba(8, 12, 22, 0.96);
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
        z-index: 9999999;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        color: #ffffff;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
        box-sizing: border-box;
        padding: 12px;
        animation: __diagFadeIn 0.25s cubic-bezier(0.16, 1, 0.3, 1);
      `;

      hud.innerHTML = `
        <style>
          @keyframes __diagFadeIn {
            from { opacity: 0; transform: scale(0.92) translateY(6px); }
            to { opacity: 1; transform: scale(1) translateY(0); }
          }
          .__cert-gh-btn:hover {
            background: rgba(255, 255, 255, 0.12) !important;
            border-color: #38bdf8 !important;
            transform: translateY(-1px);
          }
          .__cert-cyber-btn:hover {
            filter: brightness(1.15);
            transform: translateY(-1px);
          }
          .__cert-close-btn:hover {
            opacity: 0.9;
            transform: translateY(-1px);
          }
        </style>
        <div style="background: linear-gradient(160deg, rgba(30, 41, 59, 0.75), rgba(15, 23, 42, 0.98)); border: 1px solid rgba(56, 189, 248, 0.4); border-radius: 16px; padding: 18px 16px; width: 100%; max-width: 292px; text-align: center; box-shadow: 0 16px 40px rgba(0, 0, 0, 0.7);">
          
          <!-- Badge Header -->
          <div style="display: inline-flex; align-items: center; justify-content: center; width: 42px; height: 42px; background: rgba(56, 189, 248, 0.1); border: 1px solid rgba(56, 189, 248, 0.3); border-radius: 50%; margin-bottom: 8px; box-shadow: 0 0 15px rgba(56, 189, 248, 0.25);">
            <span style="font-size: 20px;">🛡️</span>
          </div>

          <h4 style="margin: 0 0 2px 0; font-size: 15px; font-weight: 700; color: #38bdf8; letter-spacing: 0.5px; text-transform: uppercase;">
            Verified Original
          </h4>
          <p style="margin: 0 0 8px 0; font-size: 11px; color: #94a3b8; font-weight: 500;">
            অরিজিনাল ক্রিয়েটর ভেরিফিকেশন
          </p>

          <!-- Meaningful Bengali Note -->
          <div style="background: rgba(56, 189, 248, 0.06); border-radius: 8px; padding: 6px 8px; margin-bottom: 10px; font-size: 11px; color: #cbd5e1; line-height: 1.4; text-align: center; border: 1px dashed rgba(56, 189, 248, 0.25);">
            🎓 শিক্ষার্থীদের সুবিধার্থে নিবেদিতভাবে ডেভেলপ করা একটি ফ্রি ও ওপেন সোর্স সমাধান।
          </div>
          
          <!-- Info Details -->
          <div style="background: rgba(0, 0, 0, 0.45); border-radius: 10px; padding: 8px 12px; margin-bottom: 10px; text-align: left; font-size: 11px; line-height: 1.6; border-left: 3px solid #38bdf8;">
            <div style="display: flex; justify-content: space-between; margin-bottom: 2px;">
              <span style="color: #94a3b8;">👨‍💻 নির্মাতা:</span>
              <strong style="color: #f8fafc; font-weight: 600;">Ikramuzzaman</strong>
            </div>
            <div style="display: flex; justify-content: space-between; margin-bottom: 2px;">
              <span style="color: #94a3b8;">📜 লাইসেন্স:</span>
              <span style="color: #4ade80; font-weight: 500;">Open Source / MIT</span>
            </div>
            <div style="display: flex; justify-content: space-between;">
              <span style="color: #94a3b8;">⚡ ইঞ্জিন:</span>
              <span style="color: #38bdf8; font-weight: 500;">TER Core v1.0</span>
            </div>
          </div>

          <!-- GitHub Link Button -->
          <a id="__cert_gh_btn" class="__cert-gh-btn" href="https://github.com/ikramuzzaman455173" target="_blank" style="display: flex; align-items: center; justify-content: center; gap: 8px; width: 100%; padding: 7px 10px; margin-bottom: 8px; background: rgba(255, 255, 255, 0.06); border: 1px solid rgba(255, 255, 255, 0.15); border-radius: 8px; color: #f1f5f9; text-decoration: none; font-size: 11px; font-weight: 500; transition: all 0.2s ease; box-sizing: border-box; cursor: pointer;">
            <svg height="14" width="14" viewBox="0 0 16 16" fill="currentColor" style="flex-shrink: 0;">
              <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/>
            </svg>
            <span>github.com/ikramuzzaman455173</span>
          </a>

          <!-- Cyberpunk Mode Toggle Button -->
          <button id="__toggle_cyber_btn" class="__cert-cyber-btn" style="width: 100%; padding: 7px 10px; margin-bottom: 8px; background: ${isCyberActive ? 'linear-gradient(135deg, #059669, #10b981)' : 'linear-gradient(135deg, #ec4899, #8b5cf6)'}; color: #fff; border: none; border-radius: 8px; font-size: 11px; font-weight: 600; cursor: pointer; text-transform: none; display: flex; align-items: center; justify-content: center; gap: 6px; transition: all 0.2s ease;">
            <span>🕶️</span> <span id="__cyber_btn_text">${isCyberActive ? 'নিয়ন মোড চালু আছে ✔' : 'সাইবারপাঙ্ক নিয়ন মোড টগল'}</span>
          </button>

          <!-- Close Action Button -->
          <button id="__close_cert_btn" class="__cert-close-btn" style="width: 100%; padding: 7px 12px; background: linear-gradient(135deg, #007bff, #0056b3); color: #fff; border: none; border-radius: 8px; font-size: 11.5px; font-weight: 600; cursor: pointer; text-transform: none; letter-spacing: 0.3px; transition: all 0.2s ease;">
            বন্ধ করুন (বা ESC চাপুন)
          </button>
        </div>
      `;

      document.body.appendChild(hud);

      // Cyberpunk mode toggle logic
      const cyberBtn = document.getElementById("__toggle_cyber_btn");
      const cyberBtnText = document.getElementById("__cyber_btn_text");
      cyberBtn?.addEventListener("click", () => {
        const isNowCyber = document.body.classList.toggle('cyberpunk-mode');
        if (chrome.storage && chrome.storage.local) {
          chrome.storage.local.set({ cyberpunkMode: isNowCyber });
        }
        if (isNowCyber) {
          cyberBtn.style.background = 'linear-gradient(135deg, #059669, #10b981)';
          cyberBtnText.textContent = 'নিয়ন মোড চালু আছে ✔';
          _fireConfetti();
        } else {
          cyberBtn.style.background = 'linear-gradient(135deg, #ec4899, #8b5cf6)';
          cyberBtnText.textContent = 'সাইবারপাঙ্ক নিয়ন মোড টগল';
        }
      });

      // GitHub link handler
      document.getElementById("__cert_gh_btn")?.addEventListener("click", (e) => {
        e.preventDefault();
        const url = "https://github.com/ikramuzzaman455173";
        if (chrome.tabs && chrome.tabs.create) {
          chrome.tabs.create({ url });
        } else {
          window.open(url, "_blank");
        }
      });

      const closeHandler = () => {
        hud.remove();
        window.removeEventListener("keydown", escKeyHandler);
      };

      const escKeyHandler = (e) => {
        if (e.key === "Escape") closeHandler();
      };

      document.getElementById("__close_cert_btn")?.addEventListener("click", closeHandler);
      window.addEventListener("keydown", escKeyHandler);
    }
  })();
});



