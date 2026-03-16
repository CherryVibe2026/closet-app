// 全局变量
let clothes = [];
const categories = {
    top: '上衣',
    pants: '裤子',
    skirt: '裙子',
    coat: '外套',
    shoes: '鞋包'
};

const seasons = {
    spring: '春季',
    summer: '夏季',
    autumn: '秋季',
    winter: '冬季'
};

// 初始化应用
function initApp() {
    // 从本地存储加载数据
    loadFromLocalStorage();
    
    // 优化移动端体验
    optimizeMobileExperience();
    
    // 初始化页面导航
    initNavigation();
    
    // 初始化添加衣服表单
    initAddClothesForm();
    
    // 初始化季节选择器
    initSeasonSelector();
    
    // 初始化智能搭配
    initCombination();
    
    // 更新首页数据
    updateHomePage();
}

// 从本地存储加载数据
function loadFromLocalStorage() {
    const storedClothes = localStorage.getItem('closet-clothes');
    if (storedClothes) {
        clothes = JSON.parse(storedClothes);
    }
}

// 保存数据到本地存储
function saveToLocalStorage() {
    localStorage.setItem('closet-clothes', JSON.stringify(clothes));
}

// 初始化页面导航
function initNavigation() {
    const navBtns = document.querySelectorAll('.nav-btn');
    navBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const page = this.getAttribute('data-page');
            
            // 更新导航按钮状态
            navBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            // 显示对应页面
            const pages = document.querySelectorAll('.page');
            pages.forEach(p => p.classList.remove('active'));
            document.getElementById(page).classList.add('active');
            
            // 如果是首页，更新数据
            if (page === 'home') {
                updateHomePage();
            }
            
            // 如果是季节页面，更新数据
            if (page === 'season') {
                updateSeasonPage('spring');
            }
        });
    });
}

// 初始化添加衣服表单
function initAddClothesForm() {
    const form = document.getElementById('add-clothes-form');
    const imageInput = document.getElementById('clothes-image');
    const imagePreview = document.getElementById('image-preview');
    
    // 图片预览
    imageInput.addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (file) {
            // 检查文件大小
            if (file.size > 5 * 1024 * 1024) { // 5MB限制
                alert('图片大小不能超过5MB');
                imageInput.value = '';
                return;
            }
            
            const reader = new FileReader();
            reader.onload = function(event) {
                imagePreview.innerHTML = `<img src="${event.target.result}" alt="衣服预览">`;
            };
            reader.readAsDataURL(file);
        } else {
            imagePreview.innerHTML = '';
        }
    });
    
    // 表单提交
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // 获取表单数据
        const imageFile = imageInput.files[0];
        const category = document.getElementById('clothes-category').value;
        const seasonCheckboxes = document.querySelectorAll('input[name="season"]:checked');
        const seasons = Array.from(seasonCheckboxes).map(cb => cb.value);
        const color = document.getElementById('clothes-color').value;
        const style = document.getElementById('clothes-style').value;
        const occasion = document.getElementById('clothes-occasion').value;
        
        // 验证
        if (!imageFile) {
            alert('请上传衣服图片');
            return;
        }
        
        if (!category) {
            alert('请选择衣服分类');
            return;
        }
        
        if (seasons.length === 0) {
            alert('请选择适用季节');
            return;
        }
        
        // 读取图片文件
        const reader = new FileReader();
        reader.onload = function(event) {
            const newClothes = {
                id: Date.now(),
                image: event.target.result,
                category: category,
                seasons: seasons,
                color: color,
                style: style,
                occasion: occasion,
                addedAt: new Date().toISOString()
            };
            
            // 添加到数组
            clothes.push(newClothes);
            
            // 保存到本地存储
            saveToLocalStorage();
            
            // 重置表单
            form.reset();
            imagePreview.innerHTML = '';
            
            // 显示成功消息
            alert('衣服添加成功！');
            
            // 更新首页
            updateHomePage();
        };
        reader.readAsDataURL(imageFile);
    });
}

// 优化移动端触摸体验
function optimizeMobileExperience() {
    // 禁用双击缩放
    let lastTouchEnd = 0;
    document.addEventListener('touchend', function(e) {
        const now = Date.now();
        if (now - lastTouchEnd < 300) {
            e.preventDefault();
        }
        lastTouchEnd = now;
    }, false);
    
    // 优化滚动性能
    if ('ontouchstart' in window) {
        document.addEventListener('touchstart', function() {}, { passive: true });
    }
}

// 初始化季节选择器
function initSeasonSelector() {
    const seasonBtns = document.querySelectorAll('.season-btn');
    seasonBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const season = this.getAttribute('data-season');
            
            // 更新按钮状态
            seasonBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            // 更新季节页面
            updateSeasonPage(season);
        });
    });
}

// 初始化智能搭配
function initCombination() {
    const generateBtn = document.getElementById('generate-combination');
    generateBtn.addEventListener('click', generateCombination);
}

// 更新首页
function updateHomePage() {
    // 更新统计数据
    document.getElementById('total-clothes').textContent = clothes.length;
    
    // 计算分类数
    const categorySet = new Set(clothes.map(item => item.category));
    document.getElementById('total-categories').textContent = categorySet.size;
    
    // 更新最近添加
    const recentClothesContainer = document.getElementById('recent-clothes');
    const recentClothes = clothes.sort((a, b) => new Date(b.addedAt) - new Date(a.addedAt)).slice(0, 5);
    
    recentClothesContainer.innerHTML = '';
    recentClothes.forEach(item => {
        const clothesItem = createClothesItem(item);
        recentClothesContainer.appendChild(clothesItem);
    });
}

// 更新季节页面
function updateSeasonPage(season) {
    const seasonReport = document.getElementById('season-report');
    const seasonClothesContainer = document.getElementById('season-clothes');
    
    // 筛选本季衣服
    const seasonClothes = clothes.filter(item => item.seasons.includes(season));
    
    // 生成季节报告
    const categoryCount = {};
    seasonClothes.forEach(item => {
        categoryCount[item.category] = (categoryCount[item.category] || 0) + 1;
    });
    
    // 检查缺少的分类
    const requiredCategories = ['top', 'pants', 'skirt', 'coat', 'shoes'];
    const missingCategories = requiredCategories.filter(cat => !categoryCount[cat]);
    
    // 生成报告HTML
    let reportHTML = `<p>本季共有 <strong>${seasonClothes.length}</strong> 件衣物</p>`;
    
    if (missingCategories.length > 0) {
        reportHTML += `
        <div class="missing-items">
            <h4>缺少以下类型的衣服：</h4>
            <ul>
                ${missingCategories.map(cat => `<li>${categories[cat]}</li>`).join('')}
            </ul>
        </div>
        `;
    } else {
        reportHTML += '<p>本季衣橱齐全，没有缺少的类型！</p>';
    }
    
    seasonReport.innerHTML = reportHTML;
    
    // 显示本季衣服
    seasonClothesContainer.innerHTML = '';
    seasonClothes.forEach(item => {
        const clothesItem = createClothesItem(item);
        seasonClothesContainer.appendChild(clothesItem);
    });
}

// 生成智能搭配
function generateCombination() {
    const combinationResult = document.getElementById('combination-result');
    
    // 筛选不同类型的衣服
    const tops = clothes.filter(item => item.category === 'top');
    const bottoms = clothes.filter(item => item.category === 'pants' || item.category === 'skirt');
    const coats = clothes.filter(item => item.category === 'coat');
    
    if (tops.length === 0 || bottoms.length === 0) {
        combinationResult.innerHTML = '<p>缺少上衣或下装，无法生成搭配</p>';
        return;
    }
    
    // 生成5套搭配
    let combinationsHTML = '';
    for (let i = 0; i < 5; i++) {
        const randomTop = tops[Math.floor(Math.random() * tops.length)];
        const randomBottom = bottoms[Math.floor(Math.random() * bottoms.length)];
        const randomCoat = coats.length > 0 ? coats[Math.floor(Math.random() * coats.length)] : null;
        
        combinationsHTML += `
        <div class="combination-set">
            <div class="combination-item">
                <img src="${randomTop.image}" alt="上衣">
                <div class="combination-item-label">上衣</div>
            </div>
            <div class="combination-item">
                <img src="${randomBottom.image}" alt="下装">
                <div class="combination-item-label">${randomBottom.category === 'pants' ? '裤子' : '裙子'}</div>
            </div>
            ${randomCoat ? `
            <div class="combination-item">
                <img src="${randomCoat.image}" alt="外套">
                <div class="combination-item-label">外套</div>
            </div>
            ` : ''}
        </div>
        `;
    }
    
    combinationResult.innerHTML = combinationsHTML;
}

// 创建衣服项元素
function createClothesItem(item) {
    const clothesItem = document.createElement('div');
    clothesItem.className = 'clothes-item';
    
    clothesItem.innerHTML = `
        <img src="${item.image}" alt="${categories[item.category]}">
        <div class="clothes-item-info">
            <div class="clothes-item-category">${categories[item.category]}</div>
            <div>颜色: ${item.color}</div>
            ${item.style ? `<div>风格: ${item.style}</div>` : ''}
            ${item.occasion ? `<div>场合: ${item.occasion}</div>` : ''}
        </div>
    `;
    
    return clothesItem;
}

// 启动应用
window.addEventListener('DOMContentLoaded', initApp);