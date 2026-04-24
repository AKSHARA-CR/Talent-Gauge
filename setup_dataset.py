# Dataset Setup Script
# This script helps organize the facial expression dataset for web access

import os
import shutil
from pathlib import Path

# Source and destination paths
SOURCE_DIR = "b"  # Your current dataset folder
DEST_DIR = "public/dataset"  # Web-accessible folder

# Emotion mapping
EMOTIONS = {
    'a': 'angry',
    'd': 'disgust', 
    'f': 'fear',
    'h': 'happy',
    'n': 'neutral'
}

def setup_dataset():
    """
    Organizes the facial expression dataset for web access
    """
    print("🔧 Setting up facial expression dataset...")
    
    # Create destination directory
    dest_path = Path(DEST_DIR)
    dest_path.mkdir(parents=True, exist_ok=True)
    
    # Create emotion subdirectories
    for emotion_code, emotion_name in EMOTIONS.items():
        emotion_dir = dest_path / emotion_name
        emotion_dir.mkdir(exist_ok=True)
        
        stress_dir = emotion_dir / "stress"
        nonstress_dir = emotion_dir / "nonstress"
        stress_dir.mkdir(exist_ok=True)
        nonstress_dir.mkdir(exist_ok=True)
    
    # Process source files
    source_path = Path(SOURCE_DIR)
    if not source_path.exists():
        print(f"❌ Source directory '{SOURCE_DIR}' not found!")
        return
    
    copied_files = 0
    
    # Process main directory files
    for file_path in source_path.glob("*.jpg"):
        if process_image_file(file_path, dest_path):
            copied_files += 1
    
    for file_path in source_path.glob("*.JPG"):
        if process_image_file(file_path, dest_path):
            copied_files += 1
    
    # Process stress/nonstress subdirectories
    stress_dir = source_path / "FINALTFEID_STRESS"
    nonstress_dir = source_path / "FINALTFEID_NONSTRESS"
    
    if stress_dir.exists():
        for file_path in stress_dir.glob("*.jpg"):
            if process_image_file(file_path, dest_path, is_stress=True):
                copied_files += 1
        for file_path in stress_dir.glob("*.JPG"):
            if process_image_file(file_path, dest_path, is_stress=True):
                copied_files += 1
    
    if nonstress_dir.exists():
        for file_path in nonstress_dir.glob("*.jpg"):
            if process_image_file(file_path, dest_path, is_stress=False):
                copied_files += 1
        for file_path in nonstress_dir.glob("*.JPG"):
            if process_image_file(file_path, dest_path, is_stress=False):
                copied_files += 1
    
    print(f"✅ Dataset setup complete! Copied {copied_files} images.")
    print(f"📁 Images organized in: {DEST_DIR}")
    
    # Generate metadata file
    generate_metadata(dest_path)

def process_image_file(file_path, dest_path, is_stress=None):
    """
    Process and copy a single image file to the appropriate destination
    """
    filename = file_path.name
    
    # Parse filename for emotion
    emotion_code = None
    for code in EMOTIONS.keys():
        if f"_{code}." in filename or f"_{code}_" in filename:
            emotion_code = code
            break
    
    if not emotion_code:
        return False
    
    emotion_name = EMOTIONS[emotion_code]
    
    # Determine stress category
    if is_stress is None:
        # Try to determine from filename patterns
        if any(x in filename for x in ['ax', 'dx', 'fx']):
            stress_category = "stress"
        elif any(x in filename for x in ['hx', 'nx']):
            stress_category = "nonstress"
        else:
            stress_category = "neutral"
    else:
        stress_category = "stress" if is_stress else "nonstress"
    
    # Copy file to appropriate location
    dest_file = dest_path / emotion_name / stress_category / filename
    try:
        shutil.copy2(file_path, dest_file)
        return True
    except Exception as e:
        print(f"⚠️ Failed to copy {filename}: {e}")
        return False

def generate_metadata(dest_path):
    """
    Generate a metadata JSON file for the dataset
    """
    metadata = {
        "dataset_name": "TFEID Facial Expression Dataset",
        "description": "Taiwan Facial Expression Image Database for emotion recognition",
        "emotions": list(EMOTIONS.values()),
        "categories": ["stress", "nonstress", "neutral"],
        "total_subjects": 41,
        "gender_distribution": {
            "female": 21,
            "male": 20
        },
        "image_format": "jpg",
        "setup_date": "2025-09-05"
    }
    
    import json
    metadata_file = dest_path / "metadata.json"
    with open(metadata_file, 'w') as f:
        json.dump(metadata, f, indent=2)
    
    print(f"📄 Generated metadata file: {metadata_file}")

if __name__ == "__main__":
    setup_dataset()
