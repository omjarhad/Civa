"""
Text processing utilities for better document formatting
"""
import re
from typing import Optional


def clean_extracted_text(text: str) -> str:
    """
    Clean and format extracted text from PDFs and other documents
    to preserve readability and structure
    """
    if not text:
        return ""
    
    # Remove markdown formatting
    text = re.sub(r'\*\*([^*]+)\*\*', r'\1', text)  # Remove bold **text**
    text = re.sub(r'###\s*', '', text)  # Remove ### headers
    text = re.sub(r'##\s*', '', text)  # Remove ## headers
    text = re.sub(r'#\s*', '', text)  # Remove # headers
    
    # Remove excessive whitespace but preserve intentional line breaks
    text = re.sub(r' +', ' ', text)  # Multiple spaces to single space
    
    # Fix common PDF extraction issues
    # Separate concatenated section headers (e.g., "CONTACTPROJECTS" -> "CONTACT\nPROJECTS")
    text = re.sub(r'(CONTACT|PROJECTS|EDUCATION|SKILLS|EXPERIENCE|OBJECTIVE|SUMMARY)([A-Z])', r'\1\n\n\2', text)
    
    # Add line breaks for better readability
    # Between lowercase and uppercase (camelCase or concatenated words)
    text = re.sub(r'([a-z])([A-Z])', r'\1\n\2', text)
    
    # Between text and numbers
    text = re.sub(r'([a-zA-Z])(\d)', r'\1 \2', text)
    
    # After periods followed by capital letters (sentence boundaries)
    text = re.sub(r'(\.)([A-Z])', r'.\n\2', text)
    
    # After colons followed by capital letters (list items)
    text = re.sub(r'(:)([A-Z])', r':\n\2', text)
    
    # Common section headers - add extra spacing
    text = re.sub(r'\b(CONTACT|PROJECTS|EDUCATION|SKILLS|EXPERIENCE|OBJECTIVE|POLICY|Executive Summary|Policy Statement|Procedures)\b', r'\n\n\1\n', text)
    
    # Email addresses - add line break before
    text = re.sub(r'([a-zA-Z])([a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,})', r'\1\n\2', text)
    
    # Phone numbers - add line break before
    text = re.sub(r'([a-zA-Z])(\+?\d{1,3}[\s-]?\d{3,})', r'\1\n\2', text)
    
    # Remove excessive newlines (more than 2)
    text = re.sub(r'\n{3,}', '\n\n', text)
    
    # Trim whitespace from each line
    lines = [line.strip() for line in text.split('\n')]
    # Remove empty lines
    lines = [line for line in lines if line]
    text = '\n'.join(lines)
    
    return text.strip()


def format_for_display(text: str, max_line_length: int = 80) -> str:
    """
    Format text for better display in UI
    """
    text = clean_extracted_text(text)
    
    # Optionally wrap long lines
    lines = text.split('\n')
    formatted_lines = []
    
    for line in lines:
        if len(line) <= max_line_length:
            formatted_lines.append(line)
        else:
            # Wrap long lines at word boundaries
            words = line.split()
            current_line = []
            current_length = 0
            
            for word in words:
                word_length = len(word) + 1  # +1 for space
                if current_length + word_length <= max_line_length:
                    current_line.append(word)
                    current_length += word_length
                else:
                    if current_line:
                        formatted_lines.append(' '.join(current_line))
                    current_line = [word]
                    current_length = len(word)
            
            if current_line:
                formatted_lines.append(' '.join(current_line))
    
    return '\n'.join(formatted_lines)
