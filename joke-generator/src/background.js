/**
 * 后台服务工作者：处理 API 请求和缓存管理
 */

const JokeAPI = {
  // API 端点
  apis: {
    jokesAPI: 'https://official-joke-api.appspot.com',
    jokeAPI: 'https://v2.jokeapi.dev/joke'
  },

  // 获取随机笑话
  async getRandomJoke(category = 'any', apiType = 'jokesAPI') {
    try {
      let url = '';
      
      if (apiType === 'jokesAPI') {
        // Official Joke API
        if (category === 'any') {
          url = `${this.apis.jokesAPI}/random_joke`;
        } else {
          url = `${this.apis.jokesAPI}/jokes/${category}/random`;
        }
      } else if (apiType === 'jokeAPI') {
        // Joke API with categories
        const categories = category === 'any' ? 'Any' : category;
        url = `${this.apis.jokeAPI}/${categories}?type=single`;
      }

      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      const data = await response.json();
      return this.formatJoke(data, apiType);
    } catch (error) {
      console.error('Error fetching joke:', error);
      return {
        success: false,
        error: error.message,
        joke: 'Failed to fetch joke. Please try again.'
      };
    }
  },

  // 格式化笑话数据
  formatJoke(data, apiType) {
    if (apiType === 'jokesAPI') {
      return {
        success: true,
        joke: data.setup ? `${data.setup}\n${data.punchline}` : data.joke,
        type: data.type || 'general',
        category: data.type === 'knock-knock' ? 'knock-knock' : 'general'
      };
    } else if (apiType === 'jokeAPI') {
      let joke = '';
      if (data.type === 'single') {
        joke = data.joke;
      } else if (data.type === 'twopart') {
        joke = `${data.setup}\n${data.delivery}`;
      }
      return {
        success: true,
        joke: joke,
        type: data.type,
        category: data.category
      };
    }
  },

  // 获取多个笑话
  async getMultipleJokes(count = 5, category = 'any') {
    const jokes = [];
    for (let i = 0; i < count; i++) {
      const joke = await this.getRandomJoke(category);
      if (joke.success) {
        jokes.push(joke);
      }
    }
    return jokes;
  },

  // 搜索笑话
  async searchJokes(keyword) {
    try {
      const response = await fetch(
        `${this.apis.jokesAPI}/jokes/search?query=${encodeURIComponent(keyword)}`
      );
      if (!response.ok) {
        throw new Error(`Search error: ${response.status}`);
      }
      const data = await response.json();
      return {
        success: true,
        results: data.map(j => ({
          joke: j.setup ? `${j.setup}\n${j.punchline}` : j.joke,
          type: j.type
        }))
      };
    } catch (error) {
      console.error('Error searching jokes:', error);
      return {
        success: false,
        error: error.message,
        results: []
      };
    }
  }
};

// 监听来自 popup 的消息
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'GET_JOKE') {
    JokeAPI.getRandomJoke(request.category, request.apiType || 'jokesAPI')
      .then(result => sendResponse(result));
    return true; // 表示会异步发送响应
  }

  if (request.action === 'GET_MULTIPLE_JOKES') {
    JokeAPI.getMultipleJokes(request.count, request.category)
      .then(result => sendResponse({ success: true, jokes: result }));
    return true;
  }

  if (request.action === 'SEARCH_JOKES') {
    JokeAPI.searchJokes(request.keyword)
      .then(result => sendResponse(result));
    return true;
  }
});

// 定期更新笑话缓存
chrome.alarms.create('updateJokeCache', { periodInMinutes: 60 });

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === 'updateJokeCache') {
    JokeAPI.getRandomJoke('any').then(joke => {
      chrome.storage.local.set({ lastJoke: joke, lastUpdate: Date.now() });
    });
  }
});

console.log('Joke Generator background service worker loaded');
