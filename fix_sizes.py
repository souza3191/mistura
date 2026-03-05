import os
import re

def fix_sizing(content):
    def repl(match):
        prefix = match.group(1) # w or h
        val = int(match.group(2))
        return f"{prefix}-[{val*4}px]"
    
    # Matches w-[8px] or h-[8px] etc where the bracketed value was originally the tailwind unit
    # But wait, my previous regex turned w-8 into w-[8px].
    # So I should look for w-[1px], w-[2px] ... w-[14px] and fix them.
    # However, some might already be correct (like w-[44px] I set manually).
    # Those wont match [1-9] or [1][0-4] specifically if I'm careful.
    
    # Let's just fix the ones I know I broke: 1-14
    content = re.sub(r'(w|h)-\[([1-9]|1[0-4])px\]', repl, content)
    return content

files_to_fix = [
    'src/UnifiedApp.tsx',
    'src/apps/impactar/components/BlogPostPreview.tsx',
    'src/apps/impactar/components/AnalysisDisplay.tsx'
]

for file_path in files_to_fix:
    full_path = os.path.join(os.getcwd(), file_path)
    if os.path.exists(full_path):
        with open(full_path, 'r', encoding='utf-8') as f:
            content = f.read()
        
        new_content = fix_sizing(content)
        
        if new_content != content:
            with open(full_path, 'w', encoding='utf-8') as f:
                f.write(new_content)
            print(f"Fixed {file_path}")
        else:
            print(f"No changes needed for {file_path}")
