// 太阳系动画 - Three.js
class SolarSystem {
    constructor() {
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.controls = null;
        this.animationId = null;
        this.isAnimating = true;
        
        // 行星数据 - 调整比例，让海王星能显示
        this.planets = [
            { name: '太阳', radius: 5, distance: 0, color: 0xffff00, speed: 0, rotationSpeed: 0.02, emissive: 0xffff00 },
            { name: '水星', radius: 0.5, distance: 10, color: 0x8c8c8c, speed: 0.04, rotationSpeed: 0.005 },
            { name: '金星', radius: 0.8, distance: 15, color: 0xff8c00, speed: 0.03, rotationSpeed: 0.004 },
            { name: '地球', radius: 0.9, distance: 20, color: 0x1e90ff, speed: 0.02, rotationSpeed: 0.003 },
            { name: '火星', radius: 0.7, distance: 25, color: 0xff4500, speed: 0.015, rotationSpeed: 0.002 },
            { name: '木星', radius: 2, distance: 35, color: 0xffa500, speed: 0.01, rotationSpeed: 0.001 },
            { name: '土星', radius: 1.7, distance: 45, color: 0xffd700, speed: 0.008, rotationSpeed: 0.0008 },
            { name: '天王星', radius: 1.3, distance: 55, color: 0x00ff7f, speed: 0.006, rotationSpeed: 0.0006 },
            { name: '海王星', radius: 1.2, distance: 65, color: 0x4169e1, speed: 0.004, rotationSpeed: 0 } // 海王星不自转
        ];
        
        this.planetMeshes = [];
        this.orbitLines = [];
        this.labels = [];
        this.moons = []; // 存储月亮的数组
        this.moonLabel = null; // 月亮标签
        
        this.init();
        this.setupControls();
        this.animate();
    }
    
    init() {
        // 创建场景
        this.scene = new THREE.Scene();
        
        // 创建相机 - 调整距离可以看到所有行星
        this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 200);
        this.camera.position.set(0, 20, 80);
        
        // 创建渲染器
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(window.innerWidth, window.innerHeight);
        this.renderer.setClearColor(0x000011);
        document.body.appendChild(this.renderer.domElement);
        
        // 添加光源
        this.addLights();
        
        // 创建星空背景
        this.createStars();
        
        // 创建行星和轨道
        this.createPlanetsAndOrbits();
        
        // 为地球创建月亮（在行星创建完成后）
        this.createMoon();
        
        // 窗口大小调整
        window.addEventListener('resize', () => this.onWindowResize());
    }
    
    addLights() {
        // 环境光
        const ambientLight = new THREE.AmbientLight(0x333333);
        this.scene.add(ambientLight);
        
        // 点光源（代表太阳光）
        const sunLight = new THREE.PointLight(0xffffff, 2, 300);
        this.scene.add(sunLight);
        
        // 方向光
        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.5);
        directionalLight.position.set(50, 50, 50);
        this.scene.add(directionalLight);
    }
    
    createStars() {
        // 创建多个层次的星星和星系效果
        
        // 第一层：大量的小星星（背景恒星）
        const backgroundStarsGeometry = new THREE.BufferGeometry();
        const backgroundStarsMaterial = new THREE.PointsMaterial({
            color: 0xffffff,
            size: 0.4,
            sizeAttenuation: true,
            transparent: true,
            opacity: 0.8
        });
        
        const backgroundStarVertices = [];
        for (let i = 0; i < 15000; i++) {
            const x = (Math.random() - 0.5) * 3000;
            const y = (Math.random() - 0.5) * 3000;
            const z = (Math.random() - 0.5) * 3000;
            backgroundStarVertices.push(x, y, z);
        }
        
        backgroundStarsGeometry.setAttribute('position', new THREE.Float32BufferAttribute(backgroundStarVertices, 3));
        const backgroundStars = new THREE.Points(backgroundStarsGeometry, backgroundStarsMaterial);
        this.scene.add(backgroundStars);
        
        // 第二层：较大的亮星（前景恒星）
        const brightStarsGeometry = new THREE.BufferGeometry();
        const brightStarsMaterial = new THREE.PointsMaterial({
            color: 0xffffff,
            size: 0.8,
            sizeAttenuation: true,
            transparent: true,
            opacity: 1.0
        });
        
        const brightStarVertices = [];
        for (let i = 0; i < 5000; i++) {
            const x = (Math.random() - 0.5) * 2500;
            const y = (Math.random() - 0.5) * 2500;
            const z = (Math.random() - 0.5) * 2500;
            brightStarVertices.push(x, y, z);
        }
        
        brightStarsGeometry.setAttribute('position', new THREE.Float32BufferAttribute(brightStarVertices, 3));
        const brightStars = new THREE.Points(brightStarsGeometry, brightStarsMaterial);
        this.scene.add(brightStars);
        
        // 第三层：彩色的星星（不同颜色的恒星）
        const coloredStarsGeometry = new THREE.BufferGeometry();
        const coloredStarsMaterial = new THREE.PointsMaterial({
            color: 0xffffff,
            size: 0.6,
            sizeAttenuation: true,
            vertexColors: true,
            transparent: true,
            opacity: 0.9
        });
        
        const coloredStarVertices = [];
        const coloredStarColors = [];
        
        const starColors = [
            0xff6b6b, // 红色
            0x4ecdc4, // 青色  
            0x45b7d1, // 蓝色
            0xf9a825, // 黄色
            0x9c27b0, // 紫色
            0xff9800, // 橙色
            0x8bc34a, // 绿色
        ];
        
        for (let i = 0; i < 3000; i++) {
            const x = (Math.random() - 0.5) * 2000;
            const y = (Math.random() - 0.5) * 2000;
            const z = (Math.random() - 0.5) * 2000;
            coloredStarVertices.push(x, y, z);
            
            // 随机选择颜色
            const color = starColors[Math.floor(Math.random() * starColors.length)];
            const r = ((color >> 16) & 255) / 255;
            const g = ((color >> 8) & 255) / 255;
            const b = (color & 255) / 255;
            
            coloredStarColors.push(r, g, b);
        }
        
        coloredStarsGeometry.setAttribute('position', new THREE.Float32BufferAttribute(coloredStarVertices, 3));
        coloredStarsGeometry.setAttribute('color', new THREE.Float32BufferAttribute(coloredStarColors, 3));
        const coloredStars = new THREE.Points(coloredStarsGeometry, coloredStarsMaterial);
        this.scene.add(coloredStars);
        
        // 创建星系效果（星云）
        this.createNebula();
    }
    
    createNebula() {
        // 创建几个简单的星云效果
        const nebulaColors = [
            { color: 0x4a148c, opacity: 0.1 }, // 紫色星云
            { color: 0x01579b, opacity: 0.08 }, // 蓝色星云
            { color: 0x880e4f, opacity: 0.12 }, // 红色星云
        ];
        
        nebulaColors.forEach((nebula, index) => {
            const nebulaGeometry = new THREE.SphereGeometry(500, 16, 16);
            const nebulaMaterial = new THREE.MeshBasicMaterial({
                color: nebula.color,
                transparent: true,
                opacity: nebula.opacity,
                side: THREE.BackSide
            });
            
            const nebulaMesh = new THREE.Mesh(nebulaGeometry, nebulaMaterial);
            
            // 随机位置
            nebulaMesh.position.set(
                (Math.random() - 0.5) * 1000,
                (Math.random() - 0.5) * 1000,
                (Math.random() - 0.5) * 1000
            );
            
            // 随机缩放
            nebulaMesh.scale.setScalar(2 + Math.random() * 3);
            
            this.scene.add(nebulaMesh);
        });
    }
    
    createPlanetsAndOrbits() {
        this.planets.forEach((planet, index) => {
            // 创建行星
            const geometry = new THREE.SphereGeometry(planet.radius, 32, 32);
            let material;
            
            if (planet.name === '太阳') {
                material = new THREE.MeshBasicMaterial({
                    color: planet.color,
                    emissive: planet.emissive,
                    emissiveIntensity: 1
                });
            } else {
                material = new THREE.MeshPhongMaterial({
                    color: planet.color,
                    shininess: 30
                });
            }
            
            const mesh = new THREE.Mesh(geometry, material);
            mesh.position.x = planet.distance;
            
            // 为土星添加光环 - 修复土星环显示
            if (planet.name === '土星') {
                const ringGeometry = new THREE.RingGeometry(planet.radius + 0.3, planet.radius + 1, 64);
                const ringMaterial = new THREE.MeshBasicMaterial({
                    color: 0xffd700,
                    side: THREE.DoubleSide,
                    transparent: true,
                    opacity: 0.8
                });
                const ring = new THREE.Mesh(ringGeometry, ringMaterial);
                ring.rotation.x = Math.PI / 2;
                mesh.add(ring);
            }
            
            this.scene.add(mesh);
            this.planetMeshes.push({
                mesh: mesh,
                data: planet,
                angle: Math.random() * Math.PI * 2
            });
            
            // 创建轨道
            if (planet.distance > 0) {
                const orbitGeometry = new THREE.RingGeometry(planet.distance - 0.05, planet.distance + 0.05, 64);
                const orbitMaterial = new THREE.MeshBasicMaterial({
                    color: 0x444444,
                    side: THREE.DoubleSide,
                    transparent: true,
                    opacity: 0.3
                });
                const orbit = new THREE.Mesh(orbitGeometry, orbitMaterial);
                orbit.rotation.x = Math.PI / 2;
                this.scene.add(orbit);
                this.orbitLines.push(orbit);
            }
            
            // 创建标签
            this.createLabel(planet.name, planet.distance + planet.radius + 1);
        });
    }
    
    // 创建地球的月亮
    createMoon() {
        // 确保地球网格已经创建
        if (this.planetMeshes.length < 4) {
            console.error('地球网格尚未创建，无法创建月亮');
            return;
        }
        
        // 月亮参数 - 增大月亮尺寸使其可见
        const moonData = {
            name: '月亮',
            radius: 0.5, // 增大尺寸使其可见
            distance: 2.5, // 距离地球的距离
            color: 0xeeeeee, // 更亮的颜色
            speed: 0.1, // 公转速度
            rotationSpeed: 0.005 // 自转速度
        };
        
        // 创建月亮的几何体和材质
        const moonGeometry = new THREE.SphereGeometry(moonData.radius, 32, 32);
        const moonMaterial = new THREE.MeshPhongMaterial({
            color: moonData.color,
            shininess: 30,
            emissive: 0x888888 // 添加发光效果
        });
        
        // 创建月亮网格
        const moonMesh = new THREE.Mesh(moonGeometry, moonMaterial);
        
        // 获取地球网格（索引3是地球）
        const earthMesh = this.planetMeshes[3].mesh;
        
        // 将月亮添加到场景中，不是地球的子元素
        this.scene.add(moonMesh);
        
        // 设置月亮的初始位置在地球旁边
        moonMesh.position.x = earthMesh.position.x + moonData.distance;
        moonMesh.position.y = 0;
        moonMesh.position.z = earthMesh.position.z;
        
        // 存储月亮信息
        this.moons.push({
            mesh: moonMesh,
            data: moonData,
            angle: Math.random() * Math.PI * 2,
            planetIndex: 3 // 地球的索引是3
        });
        
        // 创建月亮轨道
        const moonOrbitGeometry = new THREE.RingGeometry(moonData.distance - 0.05, moonData.distance + 0.05, 32);
        const moonOrbitMaterial = new THREE.MeshBasicMaterial({
            color: 0xffffff,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.4 // 更亮的轨道
        });
        const moonOrbit = new THREE.Mesh(moonOrbitGeometry, moonOrbitMaterial);
        moonOrbit.rotation.x = Math.PI / 2;
        
        // 将月亮轨道添加到场景中
        this.scene.add(moonOrbit);
        this.orbitLines.push(moonOrbit);
        
        // 创建月亮标签
        this.createMoonLabel();
    }
    
    // 创建月亮标签
    createMoonLabel() {
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.width = 256;
        canvas.height = 64;
        
        context.fillStyle = 'rgba(0, 0, 0, 0.7)';
        context.fillRect(0, 0, canvas.width, canvas.height);
        
        context.font = '24px Arial';
        context.fillStyle = 'white';
        context.textAlign = 'center';
        context.fillText('🌙 月亮', canvas.width / 2, canvas.height / 2 + 8);
        
        const texture = new THREE.CanvasTexture(canvas);
        const material = new THREE.SpriteMaterial({ map: texture });
        const sprite = new THREE.Sprite(material);
        sprite.scale.set(15, 4, 1);
        
        this.scene.add(sprite);
        this.moonLabel = sprite;
    }
    
    createLabel(text, distance) {
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.width = 256;
        canvas.height = 64;
        
        context.fillStyle = 'rgba(0, 0, 0, 0.5)';
        context.fillRect(0, 0, canvas.width, canvas.height);
        
        context.font = '24px Arial';
        context.fillStyle = 'white';
        context.textAlign = 'center';
        context.fillText(text, canvas.width / 2, canvas.height / 2 + 8);
        
        const texture = new THREE.CanvasTexture(canvas);
        const material = new THREE.SpriteMaterial({ map: texture });
        const sprite = new THREE.Sprite(material);
        sprite.scale.set(15, 4, 1);
        sprite.position.set(distance, 0, 0);
        
        this.scene.add(sprite);
        this.labels.push(sprite);
    }
    
    setupControls() {
        // 检查 OrbitControls 是否已加载
        if (typeof THREE.OrbitControls !== 'undefined') {
            // 使用 THREE.OrbitControls
            this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
            this.controls.enableDamping = true;
            this.controls.dampingFactor = 0.05;
        } else {
            console.warn('OrbitControls not found, using basic mouse controls');
            // 基本的鼠标控制替代方案
            this.setupBasicMouseControls();
        }
        
        // 控制面板事件
        const toggleButton = document.getElementById('toggleAnimation');
        const resetButton = document.getElementById('resetCamera');
        const orbitsCheckbox = document.getElementById('showOrbits');
        const labelsCheckbox = document.getElementById('showLabels');
        
        if (toggleButton) {
            toggleButton.addEventListener('click', () => {
                this.isAnimating = !this.isAnimating;
                toggleButton.textContent = this.isAnimating ? '暂停' : '播放';
            });
        }
        
        if (resetButton) {
            resetButton.addEventListener('click', () => {
                this.camera.position.set(0, 20, 80);
                if (this.controls) this.controls.reset();
            });
        }
        
        if (orbitsCheckbox) {
            orbitsCheckbox.addEventListener('change', (e) => {
                this.orbitLines.forEach(orbit => {
                    orbit.visible = e.target.checked;
                });
            });
        }
        
        if (labelsCheckbox) {
            labelsCheckbox.addEventListener('change', (e) => {
                this.labels.forEach(label => {
                    label.visible = e.target.checked;
                });
                if (this.moonLabel) {
                    this.moonLabel.visible = e.target.checked;
                }
            });
        }
    }
    
    setupBasicMouseControls() {
        let isMouseDown = false;
        let lastMouseX = 0;
        let lastMouseY = 0;
        
        this.renderer.domElement.addEventListener('mousedown', (e) => {
            isMouseDown = true;
            lastMouseX = e.clientX;
            lastMouseY = e.clientY;
        });
        
        this.renderer.domElement.addEventListener('mouseup', () => {
            isMouseDown = false;
        });
        
        this.renderer.domElement.addEventListener('mousemove', (e) => {
            if (!isMouseDown) return;
            
            const deltaX = e.clientX - lastMouseX;
            const deltaY = e.clientY - lastMouseY;
            
            this.camera.position.x -= deltaX * 0.1;
            this.camera.position.y += deltaY * 0.1;
            
            lastMouseX = e.clientX;
            lastMouseY = e.clientY;
        });
        
        this.renderer.domElement.addEventListener('wheel', (e) => {
            e.preventDefault();
            this.camera.position.z += e.deltaY * 0.1;
        });
    }
    
    animate() {
        if (this.isAnimating) {
            // 更新行星运动
            this.planetMeshes.forEach((planetObj, index) => {
                const planet = planetObj.data;
                const mesh = planetObj.mesh;
                
                // 行星自转 - 海王星除外（rotationSpeed = 0）
                mesh.rotation.y += planet.rotationSpeed;
                
                // 行星公转（除了太阳）
                if (planet.distance > 0) {
                    planetObj.angle += planet.speed;
                    mesh.position.x = Math.cos(planetObj.angle) * planet.distance;
                    mesh.position.z = Math.sin(planetObj.angle) * planet.distance;
                    
                    // 更新标签位置（只有公转的行星才需要更新标签位置）
                    if (this.labels[index]) {
                        const label = this.labels[index];
                        label.position.copy(mesh.position);
                        label.position.y += planet.radius + 2;
                    }
                } else {
                    // 太阳的标签保持固定位置（只在Y轴上稍微调整）
                    if (this.labels[index]) {
                        const label = this.labels[index];
                        label.position.y = planet.radius + 2;
                    }
                }
            });
            
            // 更新月亮运动
            this.moons.forEach((moon) => {
                const moonData = moon.data;
                const moonMesh = moon.mesh;
                const earthMesh = this.planetMeshes[moon.planetIndex].mesh;
                
                // 月亮自转
                moonMesh.rotation.y += moonData.rotationSpeed;
                
                // 月亮围绕地球公转
                moon.angle += moonData.speed;
                
                // 计算月亮相对于地球的位置
                const moonX = Math.cos(moon.angle) * moonData.distance;
                const moonZ = Math.sin(moon.angle) * moonData.distance;
                
                // 设置月亮位置（相对于地球的世界坐标）
                moonMesh.position.x = earthMesh.position.x + moonX;
                moonMesh.position.z = earthMesh.position.z + moonZ;
                moonMesh.position.y = 0;
                
                // 更新月亮轨道位置（跟随地球）
                if (this.orbitLines.length > this.planets.length - 1) {
                    const moonOrbit = this.orbitLines[this.orbitLines.length - 1];
                    moonOrbit.position.copy(earthMesh.position);
                }
                
                // 更新月亮标签位置
                if (this.moonLabel) {
                    this.moonLabel.position.copy(moonMesh.position);
                    this.moonLabel.position.y += moonData.radius + 1.5;
                }
            });
        }
        
        if (this.controls) {
            this.controls.update();
        }
        
        this.renderer.render(this.scene, this.camera);
        this.animationId = requestAnimationFrame(() => this.animate());
    }
    
    onWindowResize() {
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
    }
    
    destroy() {
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
        window.removeEventListener('resize', this.onWindowResize);
    }
}

// 页面加载完成后初始化太阳系
window.addEventListener('DOMContentLoaded', () => {
    const solarSystem = new SolarSystem();
});