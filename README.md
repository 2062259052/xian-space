# xian空间

静态 HTML / CSS / JavaScript 网站，包含分阶段物理探究课程、小车运动实验室与跨页面 xian助教。网站文件位于 `dist/`。

## 在线访问与部署

- 网站：https://2062259052.github.io/xian-space/
- 本地预览：在项目目录运行 `python3 -m http.server 8000 --directory dist`，然后访问 http://localhost:8000 。
- GitHub Pages 使用 `.github/workflows/deploy.yml` 自动部署 `dist/`，每次推送到 `main` 都会先检查代码并运行课程测试，再更新网站。
- 仓库 Settings → Pages → Source 应选择 **GitHub Actions**。

学习记录保存在浏览器中。原网站域名下的进度不会自动迁移到 GitHub Pages，可在原站导出记录留存。

## 小车探究课程

两课时，每课时40分钟，共10个阶段。第一课时依次观察、自由实验、设计表格、控制变量收集数据、建立关系；第二课时依次测验、预测停车高度、停车验证、材质迁移、完成报告。上一阶段通过核查后才解锁下一阶段，已完成阶段可回看。

- `dist/course-core.js`：阶段设计、提交校验、数据来源及控制变量检查。
- `dist/course.js`：课程工作区、开始/继续进度、可拖动的跨页面助教、实验读数填写及报告导出。
- `dist/course.css`：课程、表格、坐标图、浮层与响应式样式，沿用站点日夜主题。
- `dist/lab.js`：已有实验工具；完成实验通过 `xian:lab-result` 把结果交给课程，切页保留器材和完成结果，停车阶段显示目标区域。

## 数据与校验边界

进度、草稿、表格、实验结果与助教位置保存在当前浏览器 localStorage。没有账号云同步或教师后台。完成课程不会自动提交数据到外部服务。

对照实验要求至少4个不同高度，每个高度至少1次实际停止记录；可选择重复测量。记录检查实验来源、不同运行ID、控制条件、读数一致性和坐标量程。选择题与数值题按规则反馈；开放回答仅检查长度、必要的数据引用或完整性，不作语义评分。

这是一套浏览器内的学习流程校验，不是防篡改考试系统。JSON可导出完整记录，CSV可导出实验数据，HTML可导出独立学习报告。

## 检查

```sh
node --check dist/course-core.js
node --check dist/course.js
node --check dist/lab.js
node --check dist/app.js
node --test tests/course.test.cjs
```

浏览器验证：已从头完成10阶段，测试错误答案反馈、表格入助教、四组实际实验回传、停车验证、新材质两次标定与预测后验证、最终报告，以及切到总览后助教仍显示；已验证刷新后继续学习、器材恢复与助教拖动。
