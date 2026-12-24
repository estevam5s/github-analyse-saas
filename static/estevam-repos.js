// GitHub Repository Data Manager
class EstevamRepositoryManager {
    constructor() {
        this.repositories = [];
        this.statistics = {};
        this.loading = false;
        this.error = null;
        this.loaded = false;
    }

    /**
     * Fetch all repositories from GitHub API
     */
    async fetchRepositories() {
        if (this.loading || this.loaded) return;
        
        this.loading = true;
        this.error = null;
        
        try {
            console.log('🔄 Fetching repositories from GitHub API...');
            
            // Tentar primeiro a API básica (mais rápida)
            let apiUrl = '/api/user/estevam5s/repositories/basic';
            console.log('📡 API URL (basic):', apiUrl);
            
            const response = await fetch(apiUrl);
            console.log('📨 Response status:', response.status, response.statusText);
            
            if (!response.ok) {
                const errorText = await response.text();
                console.error('❌ Response error:', errorText);
                throw new Error(`HTTP ${response.status}: ${response.statusText}${errorText ? ' - ' + errorText : ''}`);
            }
            
            const data = await response.json();
            console.log('📦 API Response data:', data);
            
            if (data.success) {
                this.repositories = data.repositories;
                this.statistics = data.statistics;
                this.loaded = true;
                
                console.log(`✅ Loaded ${data.repositories.length} repositories successfully`);
                console.log('📊 Statistics:', this.statistics);
                
                return data;
            } else {
                console.error('❌ API returned success=false:', data.error);
                throw new Error(data.error || 'API returned success=false');
            }
            
        } catch (error) {
            console.error('💥 Error fetching repositories:', error);
            console.error('🔍 Error details:', {
                name: error.name,
                message: error.message,
                stack: error.stack
            });
            
            this.error = error.message;
            
            // Fallback to mock data in case of API failure
            console.warn('🔄 Falling back to mock data due to API error');
            this.loadFallbackData();
            
            throw error;
        } finally {
            this.loading = false;
        }
    }

    /**
     * Load fallback mock data when API fails
     */
    loadFallbackData() {
        this.repositories = [
            {
                "nome_original": "AULA-IMPLANTACAO-DE-GOVERNANCA-COM-COBIT",
                "nome_ia_gerado": "COBIT Governance Implementation",
                "link_site": "https://aula-cobit-estacio.vercel.app",
                "descricao": "Implementação de Governança com COBIT",
                "tecnologias": ["JavaScript", "HTML", "CSS"],
                "url_repositorio": "https://github.com/estevam5s/AULA-IMPLANTACAO-DE-GOVERNANCA-COM-COBIT",
                "topics": [],
                "private": false,
                "stars": 3,
                "forks": 1,
                "language": "JavaScript",
                "updated_at": "2024-02-15T10:00:00Z",
                "created_at": "2024-01-01T10:00:00Z",
                "size": 1024,
                "open_issues_count": 0,
                "watchers_count": 5,
                "default_branch": "main",
                "has_issues": true,
                "has_projects": false,
                "has_wiki": false,
                "archived": false,
                "disabled": false,
                "fork": false
            },
            {
                "nome_original": "algoritimos_e_complexidade",
                "nome_ia_gerado": "Análise Algorítmica Avançada",
                "link_site": "https://algoritimos-e-complexidade.vercel.app",
                "descricao": "Algoritmos e Complexidade",
                "tecnologias": ["JavaScript", "HTML", "CSS", "Python", "C", "Shell"],
                "url_repositorio": "https://github.com/estevam5s/algoritimos_e_complexidade",
                "topics": ["algorithms", "complexity", "computer-science"],
                "private": false,
                "stars": 12,
                "forks": 4,
                "language": "Python",
                "updated_at": "2024-03-10T10:00:00Z",
                "created_at": "2024-01-01T10:00:00Z",
                "size": 2048,
                "open_issues_count": 2,
                "watchers_count": 15,
                "default_branch": "main",
                "has_issues": true,
                "has_projects": true,
                "has_wiki": true,
                "archived": false,
                "disabled": false,
                "fork": false
            }
        ];

        this.statistics = {
            total: this.repositories.length,
            public: this.repositories.filter(r => !r.private).length,
            private: this.repositories.filter(r => r.private).length,
            stars: this.repositories.reduce((sum, r) => sum + r.stars, 0),
            forks: this.repositories.reduce((sum, r) => sum + r.forks, 0),
            with_website: this.repositories.filter(r => r.link_site).length,
            languages: {
                "JavaScript": 1,
                "Python": 1
            }
        };

        this.loaded = true;
    }

    /**
     * Get all repositories
     */
    getAllRepositories() {
        return this.repositories || [];
    }

    /**
     * Get public repositories
     */
    getPublicRepositories() {
        return this.repositories.filter(repo => !repo.private) || [];
    }

    /**
     * Get private repositories
     */
    getPrivateRepositories() {
        return this.repositories.filter(repo => repo.private) || [];
    }

    /**
     * Get repositories with website
     */
    getRepositoriesWithWebsite() {
        return this.repositories.filter(repo => repo.link_site) || [];
    }

    /**
     * Get repositories by language
     */
    getRepositoriesByLanguage(language) {
        return this.repositories.filter(repo => 
            repo.language === language || 
            (repo.tecnologias && repo.tecnologias.includes(language))
        ) || [];
    }

    /**
     * Get repository statistics
     */
    getRepositoryStats() {
        if (!this.statistics || Object.keys(this.statistics).length === 0) {
            // Calculate stats if not available
            const repos = this.getAllRepositories();
            return {
                total: repos.length,
                public: this.getPublicRepositories().length,
                private: this.getPrivateRepositories().length,
                stars: repos.reduce((sum, repo) => sum + (repo.stars || 0), 0),
                forks: repos.reduce((sum, repo) => sum + (repo.forks || 0), 0),
                with_website: this.getRepositoriesWithWebsite().length,
                languages: this.calculateLanguageStats()
            };
        }
        return this.statistics;
    }

    /**
     * Calculate language statistics
     */
    calculateLanguageStats() {
        const languages = {};
        this.repositories.forEach(repo => {
            if (repo.language && repo.language !== 'N/A') {
                languages[repo.language] = (languages[repo.language] || 0) + 1;
            }
        });
        return languages;
    }

    /**
     * Search repositories
     */
    searchRepositories(query, filters = {}) {
        let repos = this.getAllRepositories();
        
        // Apply visibility filter
        if (filters.visibility === 'public') {
            repos = this.getPublicRepositories();
        } else if (filters.visibility === 'private') {
            repos = this.getPrivateRepositories();
        } else if (filters.visibility === 'website') {
            repos = this.getRepositoriesWithWebsite();
        }
        
        // Apply search query
        if (query && query.trim()) {
            const searchTerm = query.toLowerCase().trim();
            repos = repos.filter(repo => 
                repo.nome_original.toLowerCase().includes(searchTerm) ||
                repo.nome_ia_gerado.toLowerCase().includes(searchTerm) ||
                (repo.descricao && repo.descricao.toLowerCase().includes(searchTerm)) ||
                (repo.language && repo.language.toLowerCase().includes(searchTerm)) ||
                (repo.tecnologias && repo.tecnologias.some(tech => 
                    tech.toLowerCase().includes(searchTerm)
                )) ||
                (repo.topics && repo.topics.some(topic => 
                    topic.toLowerCase().includes(searchTerm)
                ))
            );
        }
        
        return repos;
    }

    /**
     * Get loading state
     */
    isLoading() {
        return this.loading;
    }

    /**
     * Get error state
     */
    getError() {
        return this.error;
    }

    /**
     * Check if data is loaded
     */
    isLoaded() {
        return this.loaded;
    }
}

// Create global instance
const repositoryManager = new EstevamRepositoryManager();

// Legacy functions for backward compatibility
function getAllRepositories() {
    return repositoryManager.getAllRepositories();
}

function getPublicRepositories() {
    return repositoryManager.getPublicRepositories();
}

function getPrivateRepositories() {
    return repositoryManager.getPrivateRepositories();
}

function getRepositoriesWithWebsite() {
    return repositoryManager.getRepositoriesWithWebsite();
}

function getRepositoriesByLanguage(language) {
    return repositoryManager.getRepositoriesByLanguage(language);
}

function getRepositoryStats() {
    return repositoryManager.getRepositoryStats();
}

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        repositoryManager,
        EstevamRepositoryManager,
        getAllRepositories,
        getPublicRepositories,
        getPrivateRepositories,
        getRepositoriesWithWebsite,
        getRepositoriesByLanguage,
        getRepositoryStats
    };
}

// Auto-initialize when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    console.log('EstevamRepositoryManager initialized');
});