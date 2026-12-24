// GitHub Repository Analyzer - Custom JavaScript

document.addEventListener('DOMContentLoaded', function() {
    // Inicializar aplicação
    initializeApp();
});

function initializeApp() {
    // Adicionar animações de entrada
    addFadeInAnimations();
    
    // Configurar tooltips do Bootstrap
    var tooltipTriggerList = [].slice.call(document.querySelectorAll('[data-bs-toggle="tooltip"]'));
    var tooltipList = tooltipTriggerList.map(function (tooltipTriggerEl) {
        return new bootstrap.Tooltip(tooltipTriggerEl);
    });
    
    // Event listeners personalizados
    setupCustomEventListeners();
    
    console.log('🚀 GitHub Repository Analyzer inicializado!');
}

function addFadeInAnimations() {
    // Adicionar classe de animação aos elementos
    const elements = document.querySelectorAll('.card, .hero-section, .search-section');
    elements.forEach((el, index) => {
        setTimeout(() => {
            el.classList.add('fade-in');
        }, index * 100);
    });
}

function setupCustomEventListeners() {
    // Melhorar experiência de busca
    const searchInput = document.getElementById('searchQuery');
    if (searchInput) {
        searchInput.addEventListener('input', function() {
            // Feedback visual em tempo real
            if (this.value.length > 2) {
                this.classList.add('is-valid');
                this.classList.remove('is-invalid');
            } else if (this.value.length > 0) {
                this.classList.add('is-invalid');
                this.classList.remove('is-valid');
            } else {
                this.classList.remove('is-valid', 'is-invalid');
            }
        });
        
        // Enter para buscar
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                this.closest('form').submit();
            }
        });
    }
    
    // Smooth scroll para âncoras
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
}

// Funções de Análise de Repositório
function analyzeRepository(repoFullName, buttonElement) {
    if (!repoFullName) {
        showNotification('Nome do repositório inválido', 'error');
        return;
    }
    
    // Estado de carregamento do botão
    setButtonLoading(buttonElement, true);
    
    // Mostrar overlay de loading
    showLoadingOverlay(true);
    
    // Fazer requisição
    fetch('/analyze', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: `repo_full_name=${encodeURIComponent(repoFullName)}`
    })
    .then(response => {
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        return response.json();
    })
    .then(data => {
        hideLoadingOverlay();
        setButtonLoading(buttonElement, false);
        
        if (data.success && data.data) {
            showAnalysisResults(data.data, repoFullName);
            trackAnalytics('repository_analyzed', { repo: repoFullName });
        } else {
            showError(data.error || 'Erro desconhecido na análise');
        }
    })
    .catch(error => {
        console.error('Erro na análise:', error);
        hideLoadingOverlay();
        setButtonLoading(buttonElement, false);
        showError(`Erro de conexão: ${error.message}`);
    });
}

function setButtonLoading(button, isLoading) {
    if (!button) return;
    
    if (isLoading) {
        button.dataset.originalContent = button.innerHTML;
        button.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Analisando...';
        button.disabled = true;
        button.classList.add('btn-loading');
    } else {
        button.innerHTML = button.dataset.originalContent || button.innerHTML;
        button.disabled = false;
        button.classList.remove('btn-loading');
    }
}

function showLoadingOverlay(show = true) {
    const overlay = document.getElementById('loadingSpinner');
    if (overlay) {
        overlay.style.display = show ? 'flex' : 'none';
        
        if (show) {
            // Adicionar efeito de fade
            overlay.style.opacity = '0';
            setTimeout(() => {
                overlay.style.opacity = '1';
            }, 10);
        }
    }
}

function hideLoadingOverlay() {
    showLoadingOverlay(false);
}

function showAnalysisResults(data, repoFullName) {
    const modalContent = generateAnalysisHTML(data, repoFullName);
    
    document.getElementById('analysisContent').innerHTML = modalContent;
    
    // Mostrar modal com animação
    const modal = new bootstrap.Modal(document.getElementById('analysisModal'), {
        backdrop: 'static',
        keyboard: true
    });
    
    modal.show();
    
    // Adicionar animações aos elementos do modal
    setTimeout(() => {
        const items = document.querySelectorAll('.analysis-item');
        items.forEach((item, index) => {
            setTimeout(() => {
                item.style.opacity = '0';
                item.style.transform = 'translateY(20px)';
                item.style.transition = 'all 0.3s ease';
                
                setTimeout(() => {
                    item.style.opacity = '1';
                    item.style.transform = 'translateY(0)';
                }, 50);
            }, index * 100);
        });
    }, 100);
}

function generateAnalysisHTML(data, repoFullName) {
    return `
        <div class="analysis-results">
            <div class="analysis-header mb-4">
                <div class="d-flex align-items-center">
                    <div class="repo-avatar me-3">
                        <i class="fab fa-github fa-2x text-dark"></i>
                    </div>
                    <div>
                        <h5 class="mb-1">${repoFullName}</h5>
                        <small class="text-muted">Análise gerada com IA</small>
                    </div>
                </div>
            </div>
            
            <div class="row g-4">
                <div class="col-12">
                    <div class="analysis-item">
                        <label class="fw-bold text-primary mb-2">
                            <i class="fas fa-tag me-2"></i>Nome Original
                        </label>
                        <p class="analysis-value">${escapeHtml(data.nome_original)}</p>
                    </div>
                </div>
                
                <div class="col-12">
                    <div class="analysis-item highlight">
                        <label class="fw-bold text-success mb-2">
                            <i class="fas fa-robot me-2"></i>Nome Gerado por IA
                        </label>
                        <div class="d-flex align-items-center">
                            <p class="analysis-value fs-5 text-success mb-0 me-3">${escapeHtml(data.nome_ia_gerado)}</p>
                            <button class="btn btn-sm btn-outline-success" onclick="copyText('${escapeHtml(data.nome_ia_gerado)}')">
                                <i class="fas fa-copy"></i>
                            </button>
                        </div>
                    </div>
                </div>
                
                <div class="col-md-6">
                    <div class="analysis-item">
                        <label class="fw-bold text-info mb-2">
                            <i class="fas fa-link me-2"></i>Site do Projeto
                        </label>
                        <p class="analysis-value">
                            ${data.link_site ? 
                                `<a href="${escapeHtml(data.link_site)}" target="_blank" class="text-decoration-none">
                                    ${escapeHtml(data.link_site)} 
                                    <i class="fas fa-external-link-alt ms-1"></i>
                                </a>` : 
                                '<span class="text-muted">Não disponível</span>'
                            }
                        </p>
                    </div>
                </div>
                
                <div class="col-md-6">
                    <div class="analysis-item">
                        <label class="fw-bold text-warning mb-2">
                            <i class="fab fa-github me-2"></i>URL do Repositório
                        </label>
                        <p class="analysis-value">
                            <a href="${escapeHtml(data.url_repositorio)}" target="_blank" class="text-decoration-none">
                                Ver no GitHub <i class="fas fa-external-link-alt ms-1"></i>
                            </a>
                        </p>
                    </div>
                </div>
                
                <div class="col-12">
                    <div class="analysis-item">
                        <label class="fw-bold text-secondary mb-2">
                            <i class="fas fa-align-left me-2"></i>Descrição
                        </label>
                        <p class="analysis-value">${escapeHtml(data.descricao)}</p>
                    </div>
                </div>
                
                <div class="col-12">
                    <div class="analysis-item">
                        <label class="fw-bold text-purple mb-2">
                            <i class="fas fa-code me-2"></i>Tecnologias Utilizadas
                        </label>
                        <div class="technologies-list">
                            ${data.tecnologias && data.tecnologias.length > 0 ? 
                                data.tecnologias.map(tech => 
                                    `<span class="badge bg-light text-dark border me-2 mb-2" onclick="searchTechnology('${escapeHtml(tech)}')" style="cursor: pointer;" title="Buscar repositórios com ${escapeHtml(tech)}">${escapeHtml(tech)}</span>`
                                ).join('') : 
                                '<span class="text-muted">Nenhuma tecnologia identificada</span>'
                            }
                        </div>
                    </div>
                </div>
            </div>
            
            <div class="analysis-actions text-center mt-4">
                <div class="btn-group" role="group">
                    <button type="button" class="btn btn-success" onclick="copyAnalysisData(${JSON.stringify(data).replace(/"/g, '&quot;')})">
                        <i class="fas fa-copy me-2"></i>Copiar JSON
                    </button>
                    <button type="button" class="btn btn-primary" onclick="shareAnalysis('${escapeHtml(repoFullName)}', '${escapeHtml(data.nome_ia_gerado)}')">
                        <i class="fas fa-share me-2"></i>Compartilhar
                    </button>
                    <button type="button" class="btn btn-info" onclick="downloadAnalysis(${JSON.stringify(data).replace(/"/g, '&quot;')}, '${escapeHtml(repoFullName)}')">
                        <i class="fas fa-download me-2"></i>Download
                    </button>
                </div>
            </div>
        </div>
    `;
}

// Funções de Utilidade
function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function copyText(text) {
    navigator.clipboard.writeText(text).then(() => {
        showNotification('Texto copiado!', 'success');
    }).catch(() => {
        showNotification('Erro ao copiar texto', 'error');
    });
}

function copyAnalysisData(data) {
    const jsonString = JSON.stringify(data, null, 2);
    navigator.clipboard.writeText(jsonString).then(() => {
        showNotification('Dados JSON copiados para o clipboard!', 'success');
    }).catch(() => {
        showNotification('Erro ao copiar dados', 'error');
    });
}

function shareAnalysis(repoName, aiName) {
    if (navigator.share) {
        navigator.share({
            title: `Análise do Repositório: ${repoName}`,
            text: `Confira esta análise com IA: "${aiName}" para o repositório ${repoName}`,
            url: window.location.href
        }).catch(err => {
            console.log('Erro ao compartilhar:', err);
            fallbackShare(repoName, aiName);
        });
    } else {
        fallbackShare(repoName, aiName);
    }
}

function fallbackShare(repoName, aiName) {
    const shareText = `Confira esta análise com IA: "${aiName}" para o repositório ${repoName} - ${window.location.href}`;
    copyText(shareText);
    showNotification('Link de compartilhamento copiado!', 'info');
}

function downloadAnalysis(data, repoName) {
    const jsonString = JSON.stringify(data, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `${repoName.replace('/', '_')}_analysis.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    showNotification('Análise baixada!', 'success');
}

function searchTechnology(tech) {
    // Redirecionar para nova busca com a tecnologia
    const form = document.createElement('form');
    form.method = 'POST';
    form.action = '/search';
    
    const queryInput = document.createElement('input');
    queryInput.type = 'hidden';
    queryInput.name = 'query';
    queryInput.value = tech;
    
    const typeInput = document.createElement('input');
    typeInput.type = 'hidden';
    typeInput.name = 'search_type';
    typeInput.value = 'general';
    
    form.appendChild(queryInput);
    form.appendChild(typeInput);
    document.body.appendChild(form);
    form.submit();
}

function showError(message) {
    const content = `
        <div class="alert alert-danger">
            <i class="fas fa-exclamation-triangle me-2"></i>
            <strong>Erro:</strong> ${escapeHtml(message)}
        </div>
        <div class="text-center">
            <button type="button" class="btn btn-primary" onclick="location.reload()">
                <i class="fas fa-refresh me-2"></i>Tentar Novamente
            </button>
        </div>
    `;
    
    document.getElementById('analysisContent').innerHTML = content;
    new bootstrap.Modal(document.getElementById('analysisModal')).show();
}

function showNotification(message, type = 'info') {
    // Criar toast notification
    const toastContainer = getOrCreateToastContainer();
    
    const toast = document.createElement('div');
    toast.className = `toast align-items-center text-white bg-${type === 'error' ? 'danger' : type} border-0`;
    toast.setAttribute('role', 'alert');
    toast.setAttribute('aria-live', 'assertive');
    toast.setAttribute('aria-atomic', 'true');
    
    const icon = {
        success: 'check-circle',
        error: 'exclamation-triangle',
        warning: 'exclamation-circle',
        info: 'info-circle'
    }[type] || 'info-circle';
    
    toast.innerHTML = `
        <div class="d-flex">
            <div class="toast-body">
                <i class="fas fa-${icon} me-2"></i>${escapeHtml(message)}
            </div>
            <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
        </div>
    `;
    
    toastContainer.appendChild(toast);
    
    const bsToast = new bootstrap.Toast(toast, {
        autohide: true,
        delay: type === 'error' ? 5000 : 3000
    });
    
    bsToast.show();
    
    // Remover após esconder
    toast.addEventListener('hidden.bs.toast', () => {
        toast.remove();
    });
}

function getOrCreateToastContainer() {
    let container = document.getElementById('toast-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        container.className = 'toast-container position-fixed top-0 end-0 p-3';
        container.style.zIndex = '9999';
        document.body.appendChild(container);
    }
    return container;
}

// Analytics simples (opcional)
function trackAnalytics(event, data = {}) {
    // Implementar tracking se necessário
    console.log(`📊 Analytics: ${event}`, data);
}

// Função para busca de exemplo
function searchExample(query, type) {
    const searchInput = document.getElementById('searchQuery');
    if (searchInput) {
        searchInput.value = query;
        
        // Selecionar o tipo de busca correto
        const typeRadio = document.getElementById(type);
        if (typeRadio) {
            typeRadio.checked = true;
            
            // Atualizar hint se a função existir
            if (typeof updateSearchHint === 'function') {
                updateSearchHint();
            }
        }
        
        // Animar o input
        searchInput.classList.add('is-valid');
        searchInput.focus();
        
        // Auto-submit após um tempo
        setTimeout(() => {
            searchInput.closest('form').submit();
        }, 500);
    }
}

// Melhorar performance com debounce
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Otimizações de performance
const debouncedSearch = debounce((query) => {
    // Implementar busca em tempo real se necessário
    console.log('Busca debounced:', query);
}, 300);

// Export functions for global access
window.analyzeRepository = analyzeRepository;
window.searchExample = searchExample;
window.showNotification = showNotification;