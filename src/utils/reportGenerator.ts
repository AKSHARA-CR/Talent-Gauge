interface QuickPracticeReport {
  sessionDate: string;
  totalQuestions: number;
  completedQuestions: number;
  averageScore: number;
  totalTimeSpent: number;
  questionScores: Array<{
    questionId: string;
    question: string;
    category: string;
    difficulty: string;
    score: number;
    timeSpent: number;
  }>;
  recommendations: string[];
}

interface QuestionData {
  id: string;
  question: string;
  category: string;
  difficulty: string;
  timeLimit: number;
}

export const generateQuickPracticeReport = (
  questionScores: number[],
  questions: QuestionData[],
  sessionStartTime: Date,
  questionTimeSpent?: number[]
): QuickPracticeReport => {
  const sessionDate = new Date().toISOString();
  const totalQuestions = questions.length;
  const completedQuestions = questionScores.length;
  const averageScore = questionScores.length > 0 
    ? Math.round(questionScores.reduce((a, b) => a + b, 0) / questionScores.length)
    : 0;
  
  // Create detailed question scores
  const detailedScores = questions.map((question, index) => ({
    questionId: question.id,
    question: question.question,
    category: question.category,
    difficulty: question.difficulty,
    score: questionScores[index] || 0,
    timeSpent: questionTimeSpent?.[index] ?? question.timeLimit // This would be actual time in a real implementation
  }));

  // Calculate total time spent (estimated)
  const totalTimeSpent = detailedScores.reduce((acc, q) => acc + q.timeSpent, 0);

  // Generate recommendations based on performance
  const recommendations = generateRecommendations(questionScores, questions);

  return {
    sessionDate,
    totalQuestions,
    completedQuestions,
    averageScore,
    totalTimeSpent,
    questionScores: detailedScores,
    recommendations
  };
};

const generateRecommendations = (scores: number[], questions: QuestionData[]): string[] => {
  const recommendations: string[] = [];
  const averageScore = scores.reduce((a, b) => a + b, 0) / scores.length;

  if (averageScore >= 90) {
    recommendations.push("Excellent performance! You're well-prepared for interviews.");
    recommendations.push("Consider practicing more advanced scenarios or leadership questions.");
  } else if (averageScore >= 75) {
    recommendations.push("Good performance! Focus on consistency across all question types.");
    recommendations.push("Practice storytelling techniques to make your answers more engaging.");
  } else if (averageScore >= 60) {
    recommendations.push("Room for improvement. Focus on structuring your answers using the STAR method.");
    recommendations.push("Practice speaking more confidently and eliminate filler words.");
  } else {
    recommendations.push("Significant improvement needed. Consider taking interview preparation courses.");
    recommendations.push("Practice basic interview questions daily to build confidence.");
  }

  // Category-specific recommendations
  const categoryPerformance = new Map<string, number[]>();
  questions.forEach((question, index) => {
    if (!categoryPerformance.has(question.category)) {
      categoryPerformance.set(question.category, []);
    }
    if (scores[index] !== undefined) {
      categoryPerformance.get(question.category)!.push(scores[index]);
    }
  });

  categoryPerformance.forEach((categoryScores, category) => {
    const categoryAverage = categoryScores.reduce((a, b) => a + b, 0) / categoryScores.length;
    if (categoryAverage < 70) {
      recommendations.push(`Focus on improving ${category.toLowerCase()} questions - current average: ${Math.round(categoryAverage)}%`);
    }
  });

  return recommendations;
};

export const downloadReportAsPDF = (report: QuickPracticeReport): void => {
  // Import jsPDF dynamically to avoid SSR issues
  import('jspdf').then(({ jsPDF }) => {
    const doc = new jsPDF();
    
    // Set up fonts and colors
    doc.setFont('helvetica');
    
    // Header
    doc.setFillColor(102, 126, 234);
    doc.rect(0, 0, 210, 40, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(24);
    doc.text('🎯 Quick Practice Report', 105, 25, { align: 'center' });
    
    // Date
    doc.setFontSize(12);
    const formattedDate = new Date(report.sessionDate).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
    doc.text(`Generated on ${formattedDate}`, 105, 35, { align: 'center' });
    
    // Reset text color for body
    doc.setTextColor(0, 0, 0);
    let yPosition = 55;
    
    // Summary Section
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('📊 Summary', 20, yPosition);
    yPosition += 10;
    
    doc.setFontSize(12);
    doc.setFont('helvetica', 'normal');
    doc.text(`Questions Completed: ${report.completedQuestions}/${report.totalQuestions}`, 20, yPosition);
    yPosition += 8;
    doc.text(`Average Score: ${report.averageScore}%`, 20, yPosition);
    yPosition += 8;
    doc.text(`Total Time Spent: ${Math.round(report.totalTimeSpent / 60)} minutes`, 20, yPosition);
    yPosition += 15;
    
    // Question Performance Section
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('📋 Question Performance', 20, yPosition);
    yPosition += 10;
    
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    
    report.questionScores.forEach((q, index) => {
      // Check if we need a new page
      if (yPosition > 250) {
        doc.addPage();
        yPosition = 20;
      }
      
      // Question header
      doc.setFont('helvetica', 'bold');
      doc.text(`Q${index + 1}: ${q.question.substring(0, 60)}${q.question.length > 60 ? '...' : ''}`, 20, yPosition);
      yPosition += 6;
      
      // Score with color coding
      const scoreColor = q.score >= 90 ? [16, 185, 129] : 
                        q.score >= 75 ? [59, 130, 246] : 
                        q.score >= 60 ? [245, 158, 11] : [239, 68, 68];
      doc.setTextColor(...scoreColor);
      doc.setFont('helvetica', 'bold');
      doc.text(`Score: ${q.score}%`, 20, yPosition);
      
      // Reset color and add details
      doc.setTextColor(0, 0, 0);
      doc.setFont('helvetica', 'normal');
      doc.text(`Category: ${q.category} | Difficulty: ${q.difficulty} | Time: ${q.timeSpent}s`, 70, yPosition);
      yPosition += 10;
    });
    
    // Recommendations Section
    if (yPosition > 200) {
      doc.addPage();
      yPosition = 20;
    }
    
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('💡 Recommendations', 20, yPosition);
    yPosition += 10;
    
    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    
    report.recommendations.forEach((rec, index) => {
      if (yPosition > 270) {
        doc.addPage();
        yPosition = 20;
      }
      
      const lines = doc.splitTextToSize(`• ${rec}`, 170);
      doc.text(lines, 20, yPosition);
      yPosition += lines.length * 6 + 3;
    });
    
    // Footer
    const pageCount = doc.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(128, 128, 128);
      doc.text('Generated by Talent Gauge - Your AI Interview Coach', 105, 285, { align: 'center' });
      doc.text(`Page ${i} of ${pageCount}`, 105, 290, { align: 'center' });
    }
    
    // Download the PDF
    doc.save(`quick-practice-report-${new Date().toISOString().split('T')[0]}.pdf`);
  }).catch(error => {
    console.error('Failed to generate PDF:', error);
    // Fallback to HTML download if PDF generation fails
    const htmlContent = generateReportHTML(report);
    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `quick-practice-report-${new Date().toISOString().split('T')[0]}.html`;
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  });
};

export const downloadReportAsJSON = (report: QuickPracticeReport): void => {
  const dataStr = JSON.stringify(report, null, 2);
  const dataBlob = new Blob([dataStr], { type: 'application/json' });
  
  const url = URL.createObjectURL(dataBlob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `quick-practice-report-${new Date().toISOString().split('T')[0]}.json`;
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};

const generateReportHTML = (report: QuickPracticeReport): string => {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Quick Practice Report</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 800px;
            margin: 0 auto;
            padding: 20px;
            background: #f8f9fa;
        }
        .header {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 30px;
            border-radius: 10px;
            text-align: center;
            margin-bottom: 30px;
        }
        .header h1 {
            margin: 0;
            font-size: 2.5em;
        }
        .header p {
            margin: 10px 0 0 0;
            opacity: 0.9;
        }
        .summary {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 20px;
            margin-bottom: 30px;
        }
        .summary-card {
            background: white;
            padding: 20px;
            border-radius: 10px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
            text-align: center;
        }
        .summary-card h3 {
            margin: 0 0 10px 0;
            color: #666;
            font-size: 0.9em;
            text-transform: uppercase;
            letter-spacing: 1px;
        }
        .summary-card .value {
            font-size: 2em;
            font-weight: bold;
            color: #333;
        }
        .section {
            background: white;
            padding: 30px;
            border-radius: 10px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
            margin-bottom: 30px;
        }
        .section h2 {
            margin-top: 0;
            color: #333;
            border-bottom: 2px solid #eee;
            padding-bottom: 10px;
        }
        .question-item {
            padding: 15px;
            border: 1px solid #eee;
            border-radius: 8px;
            margin-bottom: 15px;
        }
        .question-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 10px;
        }
        .question-title {
            font-weight: bold;
            color: #333;
        }
        .score {
            padding: 5px 15px;
            border-radius: 20px;
            color: white;
            font-weight: bold;
        }
        .score.excellent { background: #10b981; }
        .score.good { background: #3b82f6; }
        .score.fair { background: #f59e0b; }
        .score.poor { background: #ef4444; }
        .question-details {
            display: flex;
            gap: 20px;
            font-size: 0.9em;
            color: #666;
        }
        .recommendations {
            background: #f0f9ff;
            border-left: 4px solid #3b82f6;
            padding: 20px;
            border-radius: 0 8px 8px 0;
        }
        .recommendations ul {
            margin: 10px 0;
            padding-left: 20px;
        }
        .recommendations li {
            margin-bottom: 8px;
        }
        .footer {
            text-align: center;
            color: #666;
            font-size: 0.9em;
            margin-top: 40px;
            padding-top: 20px;
            border-top: 1px solid #eee;
        }
        @media print {
            body { background: white; }
            .header { background: #667eea !important; }
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>🎯 Quick Practice Report</h1>
        <p>Generated on ${formatDate(report.sessionDate)}</p>
    </div>

    <div class="summary">
        <div class="summary-card">
            <h3>Questions Completed</h3>
            <div class="value">${report.completedQuestions}/${report.totalQuestions}</div>
        </div>
        <div class="summary-card">
            <h3>Average Score</h3>
            <div class="value">${report.averageScore}%</div>
        </div>
        <div class="summary-card">
            <h3>Time Spent</h3>
            <div class="value">${Math.round(report.totalTimeSpent / 60)}m</div>
        </div>
    </div>

    <div class="section">
        <h2>📊 Question Performance</h2>
        ${report.questionScores.map(q => `
            <div class="question-item">
                <div class="question-header">
                    <div class="question-title">${q.question}</div>
                    <div class="score ${q.score >= 90 ? 'excellent' : q.score >= 75 ? 'good' : q.score >= 60 ? 'fair' : 'poor'}">${q.score}%</div>
                </div>
                <div class="question-details">
                    <span><strong>Category:</strong> ${q.category}</span>
                    <span><strong>Difficulty:</strong> ${q.difficulty}</span>
                    <span><strong>Time:</strong> ${q.timeSpent}s</span>
                </div>
            </div>
        `).join('')}
    </div>

    <div class="section">
        <h2>💡 Recommendations</h2>
        <div class="recommendations">
            <ul>
                ${report.recommendations.map(rec => `<li>${rec}</li>`).join('')}
            </ul>
        </div>
    </div>

    <div class="footer">
        <p>Generated by Talent Gauge - Your AI Interview Coach</p>
        <p>Keep practicing and improving! 🚀</p>
    </div>
</body>
</html>`;
};
