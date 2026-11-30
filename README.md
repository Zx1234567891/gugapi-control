# 整形科技 · GUGAPi Control

面向 GUGAPi MSPM0G3519 主控与 GUGA CAN 1.6 双轮节点的现代化上位机界面原型。采用苹果式浅色工作台、全屏卡片布局、Three.js 实时模型，以及“整形科技 · int”科技开屏动画。

## 在线预览

[打开 GitHub Pages 在线界面](https://zx1234567891.github.io/gugapi-control/)

仓库通过 `.github/workflows/deploy-pages.yml` 自动执行依赖安装、生产构建和 GitHub Pages 部署。推送到 `main` 或在 Actions 中手动触发即可更新。

## 功能

- **启动序列**：粒子网络、雷达扫描、动态进度、任意键或点击进入、跳过动画。
- **设备总览**：3D 双轮底盘、轮速曲线、电池、通信链路与动作记录。
- **运动控制**：速度参数、模式切换、协议命令预览、3D 动作预览、方向点动和紧急停车。
- **实时监测**：RPY 姿态立方体、八路灰度、供电指标和 CAN 总线健康状态。
- **节点调参**：左右节点切换、参数搜索与编辑、草稿应用、Flash 保存和快照导出。
- **数据采集**：采集状态、实时曲线、原始串口日志与 CSV 导出。
- **系统设置**：串口配置、连接测试、安全偏好、记录管理和安全策略。

> 当前版本是界面与交互原型。硬件数据均标记为演示数据，尚未连接真实串口或 CAN 设备。

## 技术栈

- React 19 + TypeScript + Vite
- Three.js + React Three Fiber + Drei
- Tailwind CSS + shadcn/ui
- Lucide 图标

## 本地运行

要求 Node.js 20 或更新版本。

```bash
npm install
npm run dev
```

默认开发端口为 `3000`，也可通过 CLI 参数指定：

```bash
npm run dev -- --host 127.0.0.1 --port 7100
```

## 构建与预览

```bash
npm run build
npm run preview
```

生产文件输出到 `dist/`。

## 代码结构

```text
src/
├── App.tsx                      # 页面、交互和演示状态
├── components/
│   ├── Robot3D.tsx              # 可交互双轮底盘
│   ├── AttitudeCube3D.tsx       # IMU 姿态立方体
│   ├── BootSequence.tsx         # 开屏启动逻辑
│   └── BootSequence.css         # 开屏视觉与动效
├── App.css                      # 全屏布局、可读性和响应式规范
└── index.css                    # 全局基础样式
```

## 安全说明

原型中的停车、连接、参数保存和导出用于演示界面流程，不会直接操作真实硬件。接入实际控制器时，应优先实现停车队列、数据有效性检查、动作归属确认、断线保护和串口互斥。
