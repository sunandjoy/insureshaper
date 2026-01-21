# Node.js 安装指南

由于自动安装遇到了一些技术问题，请按照以下步骤手动安装 Node.js：

## 方法 1：使用官方安装程序（推荐）

1. 访问 Node.js 官方网站：https://nodejs.org/
2. 下载 LTS 版本（长期支持版本）
3. 运行安装程序，按照提示完成安装
4. 安装完成后，重新打开终端
5. 验证安装：运行 `node --version` 和 `npm --version`

## 方法 2：使用 winget（如果可用）

如果 winget 可以正常使用，运行：

```powershell
winget search nodejs
winget install OpenJS.NodeJS.LTS
```

## 方法 3：使用 Chocolatey（如果已安装）

```powershell
choco install nodejs-lts
```

## 安装完成后

安装完成后，在项目目录中运行：

```bash
npm install
npm run dev
```

然后访问 http://localhost:3000 查看应用。

## 验证安装

运行以下命令验证 Node.js 和 npm 是否正确安装：

```bash
node --version
npm --version
```

应该看到类似以下的输出：
- node: v20.x.x
- npm: 10.x.x
