# 归帧 Framekeep · Google 相册迁移核验工具

[中文使用指南](https://liresenti.github.io/framekeep-google-takeout-checker/zh/) · [English](README.md) · [下载离线版](https://github.com/Liresenti/framekeep-google-takeout-checker/releases/latest/download/Framekeep.html) · [所有版本](https://github.com/Liresenti/framekeep-google-takeout-checker/releases)

把 Google 相册搬到硬盘或 NAS 后，怎样确认哪些照片没搬过去？归帧可以直接比对 **Google Takeout 原始 ZIP 和迁移后的文件夹**，把需要补迁的照片、视频从多个压缩包里单独取出来。无需先将整批 ZIP 解压到磁盘。

本次发布的工具为英文界面。用桌面 Chrome 或 Edge 打开下载的 HTML 即可离线使用。无需账号或安装，扫描时只读，不上传文件。

## 用示例图库试一次

1. [直接下载 HTML](https://github.com/Liresenti/framekeep-google-takeout-checker/releases/latest/download/Framekeep.html)，在本机打开，点 **Try a sample library**。
2. 两份模拟 ZIP 中有 9 份媒体，去重后剩 8 份。其中 4 份字节完全相同，2 份未匹配，2 份需复核。
3. 点 **Unmatched** 查看未匹配项，点 **Export originals** 导出补迁包。打开新 ZIP 能看到来自不同压缩包的两个原件、一份候选 JSON 和一份清单。

![示例报告显示 8 个不重复原件，其中 2 个未匹配，另有 2 个需复核](outputs/Sample-report.png)

## 如何检查 Google 相册迁移到 NAS 后有没有遗漏？

- **Choose ZIPs**　选中同一批 Takeout 导出的全部独立 ZIP。对照通知邮件核对总数，特别留意最后一卷。
- **Choose folder**　选择已迁移的原件目录。NAS 需要先挂载到电脑。核对 Immich 导入时请选原件目录，归帧不读取 Immich 数据库或云端账号。
- **Compare**　按文件内容核验。改名、换目录仍能匹配。两边的文件都要读完，速度受硬盘和网络影响。

| 状态 | 如何处理 |
| --- | --- |
| Exact match | SHA-256 一致。多份相同的源文件合并核验。 |
| Unmatched | 没有找到匹配，默认选中。先排除剪裁、编辑或转码。 |
| Needs review | 文件同名但内容不同，或跳过部分 JPEG 附加信息后才匹配。请单独复核。 |
| Read error | 本次结果不完整，请检查压缩包、权限和硬盘后重试。 |

## 怎样只补迁缺少的文件？

展开条目核对路径和哈希，检查跨页勾选项，再点 **Export originals**。每个原件单独放在一个目录中。新 ZIP 请解压到空文件夹，确认后再手动导入并重新扫描。**Export CSV** 可导出完整报告。

## 文件数不同就说明漏迁了吗？

相册重复、转码或单独保存的 JSON 都会影响数量。归帧只核对所选文件的内容，不能检查云端是否完整导出、相册关系、拍摄日期或照片能否正常打开。**请保留原始备份，不能仅凭核验报告删除原件。**

## JSON、隐私与使用限制

- 同路径且完整文件名后追加 `.json` 或 `.supplemental-metadata.json` 的唯一未加密候选文件，小于 4 MiB 时可随原件导出。支持跨 ZIP 查找，不改写照片。文件名截断、编号错位需人工核对。
- 支持常见照片、RAW 和视频扩展名，不支持加密包、分卷 ZIP 或 TGZ。导出超过 256 MiB 时请指定新的保存位置。关闭标签页将丢失进度。尚未用真实 NAS、超大 ZIP64 或 TB 级图库压测。
- 浏览器选择目录时可能显示“上传”。离线工具在本机读取文件，云盘占位文件可能触发系统下载。报告、清单含私人路径，请勿上传至公开 Issue。
- [反馈问题](https://github.com/Liresenti/framekeep-google-takeout-checker/issues/new/choose)时只提供脱敏描述、数字或模拟样例。[构建与测试说明](CONTRIBUTING.md) · [MPL 2.0 许可证](LICENSE) · [第三方许可](THIRD_PARTY_NOTICES.txt)
