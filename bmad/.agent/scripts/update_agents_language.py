import os
import re

agents_path = r"d:\area de trbalho\pontocerto\agent\.agent\agents"

for filename in os.listdir(agents_path):
    if filename.endswith(".md"):
        filepath = os.path.join(agents_path, filename)
        with open(filepath, 'r', encoding='utf-8') as f:
            content = f.read()
        
        if "IDIOMA OBRIGATÓRIO" not in content:
            # Encontrar o segundo '---'
            match = re.search(r'---\s*\n', content)
            if match:
                # Encontrar o próximo '---'
                end_yaml = content.find('---', match.end())
                if end_yaml != -1:
                    insert_pos = end_yaml + 3
                    new_content = content[:insert_pos] + "\n<!-- IDIOMA OBRIGATÓRIO: SEMPRE RESPONDER EM PORTUGUÊS (BRASIL) -->" + content[insert_pos:]
                    with open(filepath, 'w', encoding='utf-8') as f:
                        f.write(new_content)
                    print(f"Updated {filename}")
