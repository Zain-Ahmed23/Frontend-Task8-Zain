# Quiz Master - Online Quiz Application

A vibrant and engaging quiz application built with HTML, CSS, and JavaScript. Test your knowledge with interactive multiple-choice questions!

## Features

- **Home Screen** - Welcoming interface with "Start Quiz" button
- **Interactive Quiz** - Multiple choice questions with 4 options each, randomly shuffled each time
- **Navigation** - Previous/Next buttons to move between questions
- **Timer** - 30-second countdown timer per question with warning animation and ticking sound
- **Progress Bar** - Visual indicator showing quiz completion progress
- **Score Calculation** - Instant results with detailed breakdown
- **Answer Review** - See your answers vs correct answers
- **Responsive Design** - Works perfectly on mobile and desktop
- **Vibrant UI** - Engaging color scheme and modern design
- **Sound Effects** - Background music and interactive sound feedback
- **Lose Game Screen** - Time's up screen with question review

## How to Use

1. **Open the Application**
   - Open `index.html` in any modern web browser
   - No server setup required - works offline!

2. **Start the Quiz**
   - Click the "Start Quiz" button on the home screen
   - Questions and options are randomly shuffled each time
   - Each question has 30 seconds to answer
   - Toggle sound on/off with the sound button

3. **Answer Questions**
   - Click on any option to select your answer
   - Once selected, answers cannot be changed (locked with 🔒 icon)
   - Use Previous/Next buttons to navigate between questions
   - The app automatically advances to the next question after selection
   - Ticking sound plays during last 10 seconds

4. **Submit Quiz**
   - Click "Submit Quiz" on the last question
   - Or complete all questions within time limits
   - If time runs out, you'll see the "Time's Up!" screen

5. **View Results**
   - See your score percentage and fraction
   - Review correct/incorrect answers
   - Check detailed answer breakdown

6. **Take Another Quiz**
   - Click "Take Quiz Again" to restart
   - Or "Back to Home" to return to the start
   - From "Time's Up!" screen, click "Try Again" to restart

## File Structure

```
├── index.html          # Main HTML structure
├── styles.css          # CSS styling and responsive design
├── script.js           # JavaScript functionality
├── audio-generator.js  # Audio generation for sound effects
└── README.md           # This file
```

## Technical Details

- **Pure Frontend** - No backend required, runs entirely in the browser
- **Modern JavaScript** - ES6+ features with class-based architecture
- **Responsive CSS** - Mobile-first design with CSS Grid and Flexbox
- **Progressive Enhancement** - Works without JavaScript (basic functionality)
- **Accessibility** - Keyboard navigation and screen reader friendly

## Customization

### Adding Questions
Edit the `originalQuestions` array in `script.js`:

```javascript
{
    question: "Your question here?",
    options: ["Option A", "Option B", "Option C", "Option D"],
    correct: 0  // Index of correct answer (0-3)
}
```

The app will randomly select 5 questions from your pool each time the quiz starts.

### Changing Timer
Modify the `timeLeft` value in the `startQuiz()` method and `displayQuestion()` method.

### Styling
Customize colors and design in `styles.css` using CSS variables.

## Browser Support

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## License

This project is open source and available under the MIT License.
