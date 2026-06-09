/**
 * Popup 脚本：处理用户交互和 UI 更新
 */

class JokeGenerator {
  constructor() {
    this.currentJoke = null;
    this.favorites = [];
    this.history = [];
    this.settings = {
      apiType: 'jokesAPI',
      category: 'any',
      autoPlay: false,
      fontSize: 'medium'
    };
    this.init();
  }

  init() {
    this.loadSettings();
    this.setupEventListeners();
    this.loadFavorites();
    this.loadHistory();
    this.getNewJoke();
  }

  setupEventListeners() {
    // 主要按钮
    document.getElementById('newJokeBtn')?.addEventListener('click', () => this.getNewJoke());
    document.getElementById('copyBtn')?.addEventListener('click', () => this.copyToClipboard());
    document.getElementById('shareBtn')?.addEventListener('click', () => this.shareJoke());
    document.getElementById('favoriteBtn')?.addEventListener('click', () => this.toggleFavorite());

    // 设置
    document.getElementById('categorySelect')?.addEventListener('change', (e) => {
      this.settings.category = e.target.value;
      this.saveSettings();
      this.getNewJoke();
    });

    document.getElementById('apiSelect')?.addEventListener('change', (e) => {
      this.settings.apiType = e.target.value;
      this.saveSettings();
      this.getNewJoke();
    });

    document.getElementById('fontSizeSelect')?.addEventListener('change', (e) => {
      this.settings.fontSize = e.target.value;
      this.applyFontSize();
      this.saveSettings();
    });

    // 历史和收藏
    document.getElementById('historyBtn')?.addEventListener('click', () => this.toggleHistory());
    document.getElementById('favoritesBtn')?.addEventListener('click', () => this.toggleFavorites());
    document.getElementById('clearHistoryBtn')?.addEventListener('click', () => this.clearHistory());

    // 搜索
    document.getElementById('searchBtn')?.addEventListener('click', () => this.searchJokes());
    document.getElementById('searchInput')?.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') this.searchJokes();
    });
  }

  getNewJoke() {
    const jokeContainer = document.getElementById('jokeContainer');
    jokeContainer.innerHTML = '<div class="loading">Loading joke...</div>';

    chrome.runtime.sendMessage(
      {
        action: 'GET_JOKE',
        category: this.settings.category,
        apiType: this.settings.apiType
      },
      (response) => {
        if (response.success) {
          this.currentJoke = response;
          this.displayJoke(response);
          this.addToHistory(response);
          this.updateFavoriteButton();
        } else {
          jokeContainer.innerHTML = `<div class="error">${response.error}</div>`;
        }
      }
    );
  }

  displayJoke(joke) {
    const jokeContainer = document.getElementById('jokeContainer');
    jokeContainer.innerHTML = `
      <div class="joke-content">
        <p class="joke-text">${this.escapeHtml(joke.joke)}</p>
        <span class="joke-category">${joke.category || 'General'}</span>
      </div>
    `;
    this.applyFontSize();
  }

  applyFontSize() {
    const jokeContainer = document.getElementById('jokeContainer');
    const sizes = {
      small: '14px',
      medium: '16px',
      large: '20px'
    };
    jokeContainer.style.fontSize = sizes[this.settings.fontSize] || '16px';
  }

  copyToClipboard() {
    if (!this.currentJoke) return;
    
    navigator.clipboard.writeText(this.currentJoke.joke).then(() => {
      const btn = document.getElementById('copyBtn');
      const original = btn.textContent;
      btn.textContent = '✓ Copied!';
      setTimeout(() => {
        btn.textContent = original;
      }, 2000);
    });
  }

  shareJoke() {
    if (!this.currentJoke) return;
    
    const text = `Check out this joke: "${this.currentJoke.joke}"`;
    if (navigator.share) {
      navigator.share({
        title: 'Random Joke',
        text: text
      }).catch(err => console.error('Share error:', err));
    } else {
      this.copyToClipboard();
    }
  }

  toggleFavorite() {
    if (!this.currentJoke) return;

    const index = this.favorites.findIndex(j => j.joke === this.currentJoke.joke);
    if (index === -1) {
      this.favorites.push(this.currentJoke);
    } else {
      this.favorites.splice(index, 1);
    }
    chrome.storage.local.set({ favorites: this.favorites });
    this.updateFavoriteButton();
  }

  updateFavoriteButton() {
    const btn = document.getElementById('favoriteBtn');
    const isFavorited = this.favorites.some(j => j.joke === this.currentJoke?.joke);
    btn.classList.toggle('favorited', isFavorited);
    btn.textContent = isFavorited ? '♥ Favorited' : '♡ Favorite';
  }

  addToHistory(joke) {
    this.history.unshift(joke);
    if (this.history.length > 50) {
      this.history.pop();
    }
    chrome.storage.local.set({ history: this.history });
  }

  toggleHistory() {
    const panel = document.getElementById('historyPanel');
    panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
    this.displayHistory();
  }

  displayHistory() {
    const historyList = document.getElementById('historyList');
    if (this.history.length === 0) {
      historyList.innerHTML = '<p class="empty-message">No history yet</p>';
      return;
    }
    historyList.innerHTML = this.history
      .map((joke, index) => `
        <div class="history-item">
          <p>${this.escapeHtml(joke.joke)}</p>
          <button onclick="generator.selectFromHistory(${index})">Select</button>
        </div>
      `)
      .join('');
  }

  toggleFavorites() {
    const panel = document.getElementById('favoritesPanel');
    panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
    this.displayFavorites();
  }

  displayFavorites() {
    const favoritesList = document.getElementById('favoritesList');
    if (this.favorites.length === 0) {
      favoritesList.innerHTML = '<p class="empty-message">No favorites yet</p>';
      return;
    }
    favoritesList.innerHTML = this.favorites
      .map((joke, index) => `
        <div class="favorites-item">
          <p>${this.escapeHtml(joke.joke)}</p>
          <button onclick="generator.removeFavorite(${index})">Remove</button>
        </div>
      `)
      .join('');
  }

  removeFavorite(index) {
    this.favorites.splice(index, 1);
    chrome.storage.local.set({ favorites: this.favorites });
    this.displayFavorites();
  }

  selectFromHistory(index) {
    this.currentJoke = this.history[index];
    this.displayJoke(this.currentJoke);
    this.updateFavoriteButton();
  }

  clearHistory() {
    if (confirm('Clear all history?')) {
      this.history = [];
      chrome.storage.local.set({ history: [] });
      this.displayHistory();
    }
  }

  searchJokes() {
    const keyword = document.getElementById('searchInput').value.trim();
    if (!keyword) return;

    const jokeContainer = document.getElementById('jokeContainer');
    jokeContainer.innerHTML = '<div class="loading">Searching...</div>';

    chrome.runtime.sendMessage(
      { action: 'SEARCH_JOKES', keyword },
      (response) => {
        if (response.success && response.results.length > 0) {
          this.currentJoke = response.results[0];
          this.displayJoke(this.currentJoke);
          this.addToHistory(this.currentJoke);
          
          if (response.results.length > 1) {
            alert(`Found ${response.results.length} jokes matching "${keyword}"`);
          }
        } else {
          jokeContainer.innerHTML = `<div class="error">No jokes found for "${keyword}"</div>`;
        }
      }
    );
  }

  loadSettings() {
    chrome.storage.local.get('settings', (result) => {
      if (result.settings) {
        this.settings = { ...this.settings, ...result.settings };
        this.applySettings();
      }
    });
  }

  saveSettings() {
    chrome.storage.local.set({ settings: this.settings });
  }

  applySettings() {
    const categorySelect = document.getElementById('categorySelect');
    const apiSelect = document.getElementById('apiSelect');
    const fontSizeSelect = document.getElementById('fontSizeSelect');

    if (categorySelect) categorySelect.value = this.settings.category;
    if (apiSelect) apiSelect.value = this.settings.apiType;
    if (fontSizeSelect) fontSizeSelect.value = this.settings.fontSize;
    this.applyFontSize();
  }

  loadFavorites() {
    chrome.storage.local.get('favorites', (result) => {
      if (result.favorites) {
        this.favorites = result.favorites;
      }
    });
  }

  loadHistory() {
    chrome.storage.local.get('history', (result) => {
      if (result.history) {
        this.history = result.history;
      }
    });
  }

  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}

// 初始化
let generator;
document.addEventListener('DOMContentLoaded', () => {
  generator = new JokeGenerator();
});
