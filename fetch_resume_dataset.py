#!/usr/bin/env python3
"""
Resume Dataset Fetcher
Downloads and processes resume dataset from Kaggle for the Talent Gauge application
"""

import kagglehub
import pandas as pd
import json
import os
from pathlib import Path
import re
from typing import Dict, List, Any

def download_resume_dataset():
    """Download the resume dataset from Kaggle"""
    print("📚 Downloading resume dataset from Kaggle...")
    
    try:
        # Download the dataset
        path = kagglehub.dataset_download("gauravduttakiit/resume-dataset")
        print(f"✅ Dataset downloaded to: {path}")
        return path
    except Exception as e:
        print(f"❌ Error downloading dataset: {e}")
        return None

def load_and_process_dataset(dataset_path: str) -> pd.DataFrame:
    """Load and process the resume dataset"""
    print("🔄 Processing resume dataset...")
    
    # Look for CSV files in the dataset directory
    dataset_dir = Path(dataset_path)
    csv_files = list(dataset_dir.glob("*.csv"))
    
    if not csv_files:
        print("❌ No CSV files found in dataset")
        return None
    
    # Load the first CSV file (assuming it's the main dataset)
    df = pd.read_csv(csv_files[0])
    print(f"📊 Dataset loaded: {len(df)} resumes found")
    print(f"🏷️ Columns: {list(df.columns)}")
    
    return df

def clean_and_categorize_resumes(df: pd.DataFrame) -> List[Dict[str, Any]]:
    """Clean and categorize resume data for web application"""
    print("🧹 Cleaning and categorizing resume data...")
    
    resumes = []
    
    for idx, row in df.iterrows():
        try:
            # Extract resume text and category
            resume_text = str(row.get('Resume_str', '') or row.get('Resume', '') or row.get('resume', ''))
            category = str(row.get('Category', '') or row.get('category', '') or 'General')
            
            if not resume_text or resume_text == 'nan':
                continue
            
            # Extract key information from resume text
            resume_info = extract_resume_info(resume_text, category)
            
            if resume_info:
                resume_info['id'] = f"resume_{idx:04d}"
                resumes.append(resume_info)
                
        except Exception as e:
            print(f"⚠️ Error processing resume {idx}: {e}")
            continue
    
    print(f"✅ Processed {len(resumes)} quality resumes")
    return resumes

def extract_resume_info(resume_text: str, category: str) -> Dict[str, Any]:
    """Extract structured information from resume text"""
    
    # Clean the text
    text = resume_text.replace('\\n', '\n').replace('\\t', ' ')
    
    # Extract basic info
    info = {
        'category': category.strip().title(),
        'full_text': text,
        'word_count': len(text.split()),
        'experience_level': determine_experience_level(text),
        'skills': extract_skills(text),
        'education': extract_education(text),
        'summary': extract_summary(text),
        'quality_score': calculate_quality_score(text)
    }
    
    # Only include high-quality resumes
    if info['quality_score'] >= 6:
        return info
    return None

def determine_experience_level(text: str) -> str:
    """Determine experience level from resume text"""
    text_lower = text.lower()
    
    # Count years of experience mentions
    year_patterns = [
        r'(\d+)\s*years?\s*(?:of\s*)?experience',
        r'(\d+)\s*yrs?\s*(?:of\s*)?experience',
        r'experience\s*(?:of\s*)?(\d+)\s*years?'
    ]
    
    years = []
    for pattern in year_patterns:
        matches = re.findall(pattern, text_lower)
        years.extend([int(match) for match in matches])
    
    if years:
        max_years = max(years)
        if max_years >= 8:
            return 'Senior'
        elif max_years >= 3:
            return 'Mid-Level'
        else:
            return 'Entry-Level'
    
    # Fallback: check for keywords
    if any(word in text_lower for word in ['senior', 'lead', 'principal', 'architect', 'director']):
        return 'Senior'
    elif any(word in text_lower for word in ['junior', 'intern', 'graduate', 'entry']):
        return 'Entry-Level'
    else:
        return 'Mid-Level'

def extract_skills(text: str) -> List[str]:
    """Extract skills from resume text"""
    text_lower = text.lower()
    
    # Common technical skills
    common_skills = [
        'python', 'java', 'javascript', 'react', 'node.js', 'sql', 'html', 'css',
        'machine learning', 'data science', 'ai', 'aws', 'docker', 'kubernetes',
        'project management', 'agile', 'scrum', 'leadership', 'communication',
        'problem solving', 'teamwork', 'analytical', 'strategic thinking'
    ]
    
    found_skills = []
    for skill in common_skills:
        if skill.lower() in text_lower:
            found_skills.append(skill.title())
    
    return found_skills[:10]  # Limit to top 10 skills

def extract_education(text: str) -> List[str]:
    """Extract education information"""
    education_keywords = [
        'bachelor', 'master', 'phd', 'degree', 'university', 'college',
        'b.tech', 'm.tech', 'mba', 'b.sc', 'm.sc', 'engineering'
    ]
    
    lines = text.split('\n')
    education_lines = []
    
    for line in lines:
        line_lower = line.lower()
        if any(keyword in line_lower for keyword in education_keywords):
            if len(line.strip()) > 10:  # Filter out very short lines
                education_lines.append(line.strip())
    
    return education_lines[:3]  # Limit to top 3 education entries

def extract_summary(text: str) -> str:
    """Extract or generate a summary from resume"""
    lines = text.split('\n')
    
    # Look for summary/objective sections
    summary_keywords = ['summary', 'objective', 'profile', 'about']
    
    for i, line in enumerate(lines):
        line_lower = line.lower()
        if any(keyword in line_lower for keyword in summary_keywords):
            # Get the next few lines as summary
            summary_lines = []
            for j in range(i, min(i + 5, len(lines))):
                if lines[j].strip() and len(lines[j].strip()) > 20:
                    summary_lines.append(lines[j].strip())
            
            if summary_lines:
                return ' '.join(summary_lines)[:300]  # Limit to 300 characters
    
    # Fallback: use first meaningful paragraph
    for line in lines:
        if len(line.strip()) > 50:
            return line.strip()[:300]
    
    return "Professional with relevant experience and skills."

def calculate_quality_score(text: str) -> int:
    """Calculate a quality score for the resume (1-10)"""
    score = 5  # Base score
    
    # Length check
    word_count = len(text.split())
    if word_count > 100:
        score += 1
    if word_count > 300:
        score += 1
    
    # Structure check
    if '\n' in text:
        score += 1
    
    # Professional keywords
    professional_keywords = [
        'experience', 'skills', 'education', 'project', 'responsible',
        'managed', 'developed', 'implemented', 'achieved'
    ]
    
    found_keywords = sum(1 for keyword in professional_keywords if keyword.lower() in text.lower())
    score += min(found_keywords // 2, 3)
    
    return min(score, 10)

def save_processed_data(resumes: List[Dict[str, Any]], output_dir: str = "src/data"):
    """Save processed resume data for the web application"""
    print("💾 Saving processed data...")
    
    # Create output directory
    output_path = Path(output_dir)
    output_path.mkdir(parents=True, exist_ok=True)
    
    # Group by category
    categories = {}
    for resume in resumes:
        category = resume['category']
        if category not in categories:
            categories[category] = []
        categories[category].append(resume)
    
    # Save by category
    for category, category_resumes in categories.items():
        # Sort by quality score
        category_resumes.sort(key=lambda x: x['quality_score'], reverse=True)
        
        filename = f"resumes_{category.lower().replace(' ', '_')}.json"
        filepath = output_path / filename
        
        with open(filepath, 'w', encoding='utf-8') as f:
            json.dump(category_resumes, f, indent=2, ensure_ascii=False)
        
        print(f"📄 Saved {len(category_resumes)} {category} resumes to {filename}")
    
    # Save summary
    summary = {
        'total_resumes': len(resumes),
        'categories': {cat: len(resumes_list) for cat, resumes_list in categories.items()},
        'last_updated': pd.Timestamp.now().isoformat(),
        'quality_distribution': {
            'high': len([r for r in resumes if r['quality_score'] >= 8]),
            'medium': len([r for r in resumes if 6 <= r['quality_score'] < 8]),
            'low': len([r for r in resumes if r['quality_score'] < 6])
        }
    }
    
    with open(output_path / "resume_summary.json", 'w') as f:
        json.dump(summary, f, indent=2)
    
    print(f"📊 Saved summary: {summary['total_resumes']} resumes across {len(summary['categories'])} categories")

def main():
    """Main function to process resume dataset"""
    print("🚀 Starting Resume Dataset Processing...")
    
    # Download dataset
    dataset_path = download_resume_dataset()
    if not dataset_path:
        return
    
    # Load and process
    df = load_and_process_dataset(dataset_path)
    if df is None:
        return
    
    # Clean and categorize
    resumes = clean_and_categorize_resumes(df)
    if not resumes:
        print("❌ No quality resumes found")
        return
    
    # Save processed data
    save_processed_data(resumes)
    
    print("✅ Resume dataset processing complete!")
    print(f"🎯 {len(resumes)} quality resumes ready for use")

if __name__ == "__main__":
    main()
