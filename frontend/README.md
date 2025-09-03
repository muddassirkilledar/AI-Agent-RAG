# AI Agent Frontend

A modern, ChatGPT-like React interface for your AI agent backend.

## Features

- 🎨 Modern, responsive design inspired by ChatGPT
- 💬 Real-time chat interface
- 🔄 Auto-resizing text input
- 📱 Mobile-friendly responsive design
- ⚡ Smooth animations and transitions
- 🎯 Integration with your AI agent backend

## Prerequisites

- Node.js (version 14 or higher)
- npm or yarn
- Your AI agent backend running on port 3000

## Installation

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

## Running the Application

1. Make sure your backend server is running on port 3000
2. Start the React development server:
   ```bash
   npm start
   ```

3. Open your browser and navigate to `http://localhost:3001`

The frontend will automatically proxy API requests to your backend server.

## Available Scripts

- `npm start` - Starts the development server
- `npm build` - Builds the app for production
- `npm test` - Runs the test suite
- `npm eject` - Ejects from Create React App (not recommended)

## Project Structure

```
frontend/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   ├── ChatInput.js
│   │   ├── ChatInput.css
│   │   ├── ChatMessage.js
│   │   └── ChatMessage.css
│   ├── App.js
│   ├── App.css
│   ├── index.js
│   └── index.css
├── package.json
└── README.md
```

## Customization

The UI is designed to be easily customizable:

- Colors and themes can be modified in the CSS files
- Component behavior can be adjusted in the React components
- The backend API endpoint is configured in `App.js`

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Troubleshooting

If you encounter issues:

1. Make sure your backend server is running on port 3000
2. Check the browser console for any error messages
3. Verify that all dependencies are properly installed
4. Ensure you're using a compatible Node.js version

