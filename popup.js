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
});
