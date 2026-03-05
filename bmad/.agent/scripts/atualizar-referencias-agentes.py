#!/usr/bin/env python3
"""
Script para atualizar referências de nomes de agentes de inglês para português
"""

import os
import re
from pathlib import Path

# Mapeamento de nomes antigos para novos
AGENT_MAPPING = {
    'frontend-specialist': 'especialista-frontend',
    'backend-specialist': 'especialista-backend',
    'mobile-developer': 'desenvolvedor-mobile',
    'project-planner': 'planejador-projeto',
    'orchestrator': 'orquestrador',
    'security-auditor': 'auditor-seguranca',
    'debugger': 'depurador',
    'game-developer': 'desenvolvedor-jogos',
    'devops-engineer': 'engenheiro-devops',
    'test-engineer': 'engenheiro-testes',
    'qa-automation-engineer': 'engenheiro-qa-automacao',
    'performance-optimizer': 'otimizador-performance',
    'seo-specialist': 'especialista-seo',
    'documentation-writer': 'escritor-documentacao',
    'code-explorer': 'explorador-codigo',
    'project-explorer': 'explorador-projeto',
    'product-manager': 'gerente-produto',
    'penetration-tester': 'testador-penetracao',
    'database-architect': 'arquiteto-banco-dados',
}

def update_file(file_path):
    """Atualiza um arquivo substituindo os nomes antigos pelos novos"""
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read()
        
        original_content = content
        
        # Substituir cada nome antigo pelo novo
        for old_name, new_name in AGENT_MAPPING.items():
            # Substituir em diferentes contextos
            patterns = [
                (f'`{old_name}`', f'`{new_name}`'),  # Em backticks
                (f'"{old_name}"', f'"{new_name}"'),  # Em aspas duplas
                (f"'{old_name}'", f"'{new_name}'"),  # Em aspas simples
                (f'{old_name}.md', f'{new_name}.md'),  # Em nomes de arquivo
                (f'/{old_name}/', f'/{new_name}/'),  # Em caminhos
            ]
            
            for old_pattern, new_pattern in patterns:
                content = content.replace(old_pattern, new_pattern)
        
        # Se houve mudanças, salvar o arquivo
        if content != original_content:
            with open(file_path, 'w', encoding='utf-8') as f:
                f.write(content)
            return True
        return False
    except Exception as e:
        print(f"❌ Erro ao processar {file_path}: {e}")
        return False

def main():
    """Função principal"""
    agent_dir = Path('.agent')
    
    if not agent_dir.exists():
        print("❌ Diretório .agent não encontrado!")
        return
    
    print("🔄 Atualizando referências de agentes...")
    print()
    
    updated_files = []
    
    # Processar todos os arquivos .md
    for md_file in agent_dir.rglob('*.md'):
        if update_file(md_file):
            updated_files.append(md_file)
            print(f"✅ {md_file.relative_to(agent_dir)}")
    
    print()
    print(f"📊 Total de arquivos atualizados: {len(updated_files)}")
    
    if updated_files:
        print()
        print("✅ Atualização concluída com sucesso!")
    else:
        print()
        print("ℹ️  Nenhum arquivo precisou ser atualizado.")

if __name__ == '__main__':
    main()
