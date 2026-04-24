# Talent Gauge - AI-Powered Mock Interview Platform

A comprehensive interview preparation platform with real-time AI feedback and professional resume gallery.

## 🌟 Key Features

### 🎯 AI-Powered Mock Interviews
- **Real-time Emotion Analysis**: AI-powered facial expression detection
- **Live Transcription**: Speech-to-text with confidence tracking
- **Performance Metrics**: Real-time confidence, stress, and focus analysis
- **Instant Feedback**: Immediate suggestions for improvement

### 📚 Professional Resume Gallery
- **962+ Quality Resumes**: Across 25+ professional categories
- **Smart Search & Filtering**: Find resumes by skills, experience, or category
- **Quality Scoring**: Each resume rated 1-10 for professional standards
- **Industry Insights**: Learn from successful resume patterns

### 🧪 ATS Resume Analyzer (NEW!)
- Upload PDF/DOCX resume for ATS-style scoring
- Keyword coverage against pasted Job Description
- Formatting & structural issue detection
- Readability & basic grammar insights
- Actionable recommendations (sections & bullet rewrites)
- Accessible at `/ats`

### 🚀 Advanced Interview Features
- **Multiple Interview Types**: Behavioral, Technical, and Case Study formats
- **Role-Specific Questions**: Tailored questions for different job positions
- **Demo Mode**: Practice without camera/microphone access
- **Detailed Reports**: Comprehensive post-interview analysis

## 🏗️ Technologies Used

### Frontend
- **React 18** with TypeScript
- **Vite** for fast development
- **Tailwind CSS** for styling
- **shadcn/ui** component library
- **React Router** for navigation

### AI & Machine Learning
- **TensorFlow.js** - Real-time face detection
- **MediaPipe Face Mesh** - Facial landmark analysis
- **Custom Emotion Detection** - Privacy-first emotion analysis

### Data Processing
- **Python** - Resume dataset processing
- **Kaggle API** - Professional resume dataset
- **Pandas** - Data analysis and cleaning
- **Custom NLP** - Skills and experience extraction

## 🚀 Quick Setup

### Option 1: Automated Setup (Recommended)
Run the setup script to automatically configure everything:

```bash
# Windows
./setup_resume_feature.bat

# Manual steps if needed
npm install
python fetch_resume_dataset.py
npm run dev
```

### Option 2: Manual Setup

```sh
# Step 1: Clone the repository
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory
cd <YOUR_PROJECT_NAME>

# Step 3: Install dependencies
npm install

# Step 4: Setup Python environment (for resume feature)
pip install kagglehub pandas numpy

# Step 5: Download and process resume dataset
python fetch_resume_dataset.py

# Step 6: Start the development server
npm run dev
```

### Prerequisites
- **Node.js 16+** and npm
- **Python 3.7+** (for resume dataset processing)
- Modern browser with WebRTC support

## 📚 Resume Gallery Usage

### Accessing the Gallery
1. Start the application (`npm run dev`)
2. On the main setup page, click **"Browse Resumes"**
3. Or navigate directly to `/resumes`

### Available Categories
- **Technology**: Data Science, Java/Python Developer, DevOps, Web Design
- **Engineering**: Mechanical, Civil, Electrical Engineering
- **Business**: Business Analyst, Operations Manager, Sales, HR
- **Testing**: Automation Testing, QA, Database Management
- **And 15+ more professional categories**

### Search & Filter Features
- **Text Search**: Find resumes containing specific keywords
- **Category Filter**: Browse by job category
- **Experience Level**: Filter by Entry, Mid, or Senior level
- **Quality Score**: All resumes rated 1-10 for professional standards

## 🤖 AI Features

### Real-time Analysis
- **Face Detection**: MediaPipe-powered facial tracking
- **Emotion Recognition**: Joy, confidence, stress, and focus detection
- **Speech Analysis**: Real-time transcription and confidence scoring
- **Performance Metrics**: Live feedback on interview performance

### Privacy-First Design
- **Local Processing**: All AI analysis happens in your browser
- **No Data Upload**: Video and audio never leave your device
- **Optional Recording**: Enable only if needed for review

## 🎯 Interview Types

### Behavioral Interviews
- Past experience questions
- STAR method practice
- Soft skills assessment
- Cultural fit evaluation

### Technical Interviews
- Problem-solving scenarios
- Technical knowledge testing
- Code architecture discussions
- System design questions

### Case Study Interviews
- Business scenario analysis
- Strategic thinking assessment
- Data-driven decision making
- Presentation skills evaluation

## 📊 Performance Analytics

### Real-time Metrics
- **Confidence Score**: 0-100% based on voice and facial analysis
- **Emotion Distribution**: Breakdown of emotional states
- **Speech Quality**: Clarity, pace, and filler word detection
- **Eye Contact**: Gaze tracking and engagement measurement

### Post-Interview Reports
- **Overall Score**: Comprehensive performance rating
- **Strengths**: Areas where you performed well
- **Improvement Areas**: Specific suggestions for enhancement
- **Charts & Graphs**: Visual representation of your performance

## 🔧 Configuration Options

### Demo Mode
- Simulates camera and microphone input
- Perfect for testing without hardware
- Uses mock data for AI analysis

### Low Power Mode
- Reduces AI processing intensity
- Better performance on older devices
- Maintains core functionality

### Custom Themes
- Light and dark mode support
- Customizable UI preferences
- Accessibility-friendly design

## 🚀 Deployment

### Development
```bash
npm run dev  # Starts local development server
```

### Production Build
```bash
npm run build  # Creates optimized production build
npm run preview  # Preview production build locally
```

### Hosting Options
- **Vercel**: One-click deployment
- **Netlify**: Static site hosting
- **GitHub Pages**: Free hosting option
- **Custom Server**: Node.js deployment

## 📁 Project Structure

```
src/
├── components/           # React components
│   ├── ui/              # Reusable UI components
│   ├── InterviewSetup.tsx    # Main setup interface
│   ├── ResumeGallery.tsx     # Resume browsing interface
│   └── ...
├── data/                # Resume dataset (JSON files)
├── pages/               # Route components
├── hooks/               # Custom React hooks
└── utils/               # Utility functions

public/
├── data/                # Resume JSON files (web accessible)
└── ...

Python Scripts:
├── fetch_resume_dataset.py   # Downloads and processes resumes
└── setup_dataset.py         # Facial expression dataset setup
```

## 🤝 Contributing

We welcome contributions! Please:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

### Development Guidelines
- Follow TypeScript best practices
- Use consistent code formatting
- Add tests for new features
- Update documentation

## 📄 License

This project is open source and available under the MIT License.

## 🆘 Support & Troubleshooting

### Common Issues

**Resume Gallery Not Loading**
- Ensure Python dependencies are installed
- Run `python fetch_resume_dataset.py`
- Check `/public/data/` for JSON files

**AI Features Not Working**
- Verify browser supports WebRTC
- Check camera/microphone permissions
- Try refreshing the page

**Build Errors**
- Clear node_modules: `rm -rf node_modules && npm install`
- Check Node.js version (16+ required)
- Update dependencies: `npm update`

### Getting Help
- Check the documentation files in the project
- Review console errors in browser developer tools
- Ensure all prerequisites are installed

---

**Built with ❤️ for better interview preparation**
