
import os
import re

def replace_colors(directory):
    replacements = {
        r'violet-(\d+)': r'teal-\1',
        r'purple-(\d+)': r'teal-\1',
        r'indigo-(\d+)': r'cyan-\1',
        r'fuchsia-(\d+)': r'emerald-\1',
        r'magenta-(\d+)': r'teal-\1',
    }
    
    for root, dirs, files in os.walk(directory):
        for file in files:
            if file.endswith(('.tsx', '.ts', '.html', '.css')):
                path = os.path.join(root, file)
                try:
                    with open(path, 'r', encoding='utf-8') as f:
                        content = f.read()
                    
                    new_content = content
                    for pattern, repl in replacements.items():
                        new_content = re.sub(pattern, repl, new_content)
                    
                    if new_content != content:
                        with open(path, 'w', encoding='utf-8') as f:
                            f.write(new_content)
                        print(f"Updated {path}")
                except Exception as e:
                    print(f"Error processing {path}: {e}")

if __name__ == "__main__":
    replace_colors('src')
    replace_colors('.') # Check root for index.html/css
