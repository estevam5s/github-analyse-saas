#!/usr/bin/env python3
"""
Script para executar a aplicação Flask
=====================================
"""

from app import app
from config import config
import os

if __name__ == '__main__':
    # Determinar ambiente
    env = os.environ.get('FLASK_ENV', 'development')
    app_config = config.get(env, config['default'])
    
    print(f"""
🚀 GITHUB REPOSITORY ANALYZER - FLASK WEB APP
============================================
Ambiente: {env}
Debug: {app_config.DEBUG}
Host: {app_config.HOST}
Porta: {app_config.PORT}

Acesse: http://localhost:{app_config.PORT}
    """)
    
    app.run(
        debug=app_config.DEBUG,
        host=app_config.HOST,
        port=app_config.PORT
    )