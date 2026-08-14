document.addEventListener('DOMContentLoaded', () => {
  const selectValueEl = document.getElementById('selectValue');
  const likeTextEl = document.getElementById('likeText');
  const dislikeTextEl = document.getElementById('dislikeText');
  const autoSubmitEl = document.getElementById('autoSubmit');
  const statusMessageEl = document.getElementById('statusMessage');

  // Load saved data safely
  if (chrome.storage && chrome.storage.local) {
    chrome.storage.local.get(['selectValue', 'likeText', 'dislikeText', 'autoSubmit'], (result) => {
      if (result.selectValue) selectValueEl.value = result.selectValue;
      if (result.likeText) likeTextEl.value = result.likeText;
      if (result.dislikeText) dislikeTextEl.value = result.dislikeText;
      if (result.autoSubmit !== undefined) autoSubmitEl.checked = result.autoSubmit;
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

  selectValueEl.addEventListener('change', saveState);
  likeTextEl.addEventListener('input', saveState);
  dislikeTextEl.addEventListener('input', saveState);
  autoSubmitEl.addEventListener('change', saveState);

  // Smart Generate Feature
  const aiGenerateBtn = document.getElementById('aiGenerateBtn');
  const feedbackData = {
    strongly_agree: {
      likes: [
        "Absolutely brilliant teaching! One of the best instructors I've ever had.",
        "The classes were incredibly engaging, and the teacher's enthusiasm was contagious.",
        "Exceptional clarity in explaining complex concepts. Outstanding real-world examples.",
        "An outstanding educational experience. The teacher went above and beyond for students."
      ],
      dislikes: [
        "None at all. The entire course was perfectly executed.",
        "Nothing to complain about. It was a flawless experience.",
        "I have zero negative feedback. Everything was beyond my expectations.",
        "No issues whatsoever. Keep up the phenomenal work!"
      ]
    },
    agree: {
      likes: [
        "The instructor was highly engaging and explained complex topics clearly.",
        "Very knowledgeable and always ready to help students with their doubts.",
        "Excellent teaching methodology. The classes were interactive and fun.",
        "I really appreciated the clear communication and structured lesson plans."
      ],
      dislikes: [
        "No specific feedback to share. Keep up the good work!",
        "None. The classes were well balanced.",
        "Everything was great, maybe just provide a few more practice materials.",
        "Nothing major. Perhaps a few more interactive quizzes would be fun."
      ]
    },
    neutral: {
      likes: [
        "The materials provided were helpful and the teacher was punctual.",
        "Good effort from the teacher. The syllabus was covered on time.",
        "The teaching was okay, and the standard concepts were delivered properly.",
        "The classes were fairly standard with decent explanations."
      ],
      dislikes: [
        "The pace could be adjusted for better understanding.",
        "More interactive sessions and student engagement would be nice.",
        "Some topics needed more in-depth explanation rather than just reading slides.",
        "Average experience. The lectures felt a bit monotonous at times."
      ]
    },
    disagree: {
      likes: [
        "The teacher was polite and maintained a professional attitude.",
        "Appreciate the effort put into creating the presentation slides.",
        "The reference materials provided at the beginning were somewhat helpful.",
        "Classes started on time, which was appreciated."
      ],
      dislikes: [
        "The teaching pace was too fast, making it hard to follow the core concepts.",
        "Classes lacked interactivity and were mostly one-way lectures.",
        "Needs improvement in explaining difficult topics. Real-world examples were missing.",
        "Communication could be better. Doubts were not always addressed clearly."
      ]
    },
    strongly_disagree: {
      likes: [
        "The course outline was provided early in the semester.",
        "The grading policy was mentioned at the beginning of the course.",
        "Attendance was tracked regularly.",
        "The classroom was well-organized."
      ],
      dislikes: [
        "The teaching style was highly ineffective. I struggled to understand most of the topics.",
        "There was a complete lack of student engagement. The classes were extremely monotonous.",
        "The instructor was often unprepared and rushed through the syllabus without proper explanations.",
        "Very poor communication. Student queries were either ignored or not answered adequately."
      ]
    }
  };

  aiGenerateBtn.addEventListener('click', () => {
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
  });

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
