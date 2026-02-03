---
layout: doc
title: 安装和SSH配置
--- 
# 安装Linux（Windows篇）
::: tip 安装前的准备
- 虚拟机（VMware Workstation，VirtualBox等）
- Linux镜像（RockyLinux，AlmaLinux，OracleLinux等）
- SSH客户端（Xshell，Electerm，MobaXterm等）
:::
## 安装虚拟机
::: info 提醒
- 这里我用的虚拟机是Vmware Workstation，可以去官网下载 [→](https://www.vmware.com)  
- 值得一提的是，在官网下载安装包，不是个容易的事，就是很麻烦，很折腾。建议去自找信任的渠道直接下载安装包。
- 安装的时候没什么好说的，就是一直下一步下一步下一步就可以了。
:::

::: details 官网下载Vmware图文教程合集（急用不推荐）
1. <https://www.vmware.com>(挂上梯子更快) 
<img src="/img/img_linux/vm1.png" alt="图片丢失了" width="300px" height="300px">  
2. <img src="/img/img_linux/vm2.png" alt="图片丢失了" width="300px" height="300px">  
3. <img src="/img/img_linux/vm3.png" alt="图片丢失了" width="300px" height="300px">  
4. <img src="/img/img_linux/vm4.png" alt="图片丢失了" width="300px" height="300px">  
5. <img src="/img/img_linux/vm5.png" alt="图片丢失了" width="300px" height="300px">  
6. <img src="/img/img_linux/vm6.png" alt="图片丢失了" width="300px" height="300px">  
- 其实到这里应该可以下载了，但下载的时候还让你填地址信息，后面等待审核通过才能下载！！！


:::

::: details 关于Vmware的汉化
- 鼠标右键vmware图标，选择“属性”，在“目标”最后面添加`--locale zh_CN`，注意双引号后面要有一个空格。点击下应用不报错，就成功了。图示如下：
<img src="/img/img_linux/vm7.png" alt="图片丢失了" width="300px" height="300px">      
--- 
  
- 为什么添加了空格还是没用?  

很有可能是你的vmware根本没有中文语言包,[点这里看解决方法→](https://zhuanlan.zhihu.com/p/1962280094975374111)
:::

## 准备镜像

::: info 提示
- 这里的镜像我用的Oracle，官网https://yum.oracle.com/oracle-linux-isos.html
- Oracle和Rock，Alma他们三都是大差不差的。先下载放到一个位置存起来，后面安装的时候会用到。
::: 

## 创建虚拟机
::: details 图文教程合集

<img src="/img/img_linux/vm8.png" alt="图片丢失了" width="300px" height="300px">      
<img src="/img/img_linux/vm9.png" alt="图片丢失了" width="300px" height="300px">      
<img src="/img/img_linux/vm10.png" alt="图片丢失了" width="300px" height="300px">      
<img src="/img/img_linux/vm11.png" alt="图片丢失了" width="300px" height="300px">      
这里版本选择你下载镜像那个名字，如果找不到下拉到下面`其他Linux6.x内核 64位`
<img src="/img/img_linux/vm12.png" alt="图片丢失了" width="300px" height="300px">

<img src="/img/img_linux/vm14.png" alt="图片丢失了" width="300px" height="300px">
<img src="/img/img_linux/vm15.png" alt="图片丢失了" width="300px" height="300px">
<img src="/img/img_linux/vm16.png" alt="图片丢失了" width="300px" height="300px">
<img src="/img/img_linux/vm17.png" alt="图片丢失了" width="300px" height="300px">
<img src="/img/img_linux/vm18.png" alt="图片丢失了" width="300px" height="300px">
<img src="/img/img_linux/vm19.png" alt="图片丢失了" width="300px" height="300px">
<img src="/img/img_linux/vm20.png" alt="图片丢失了" width="300px" height="300px">
<img src="/img/img_linux/vm21.png" alt="图片丢失了" width="300px" height="300px">  

- 最后无脑下一步起一个名字，点击完成就OK了。
:::  
## 安装Linux
::: details 图文教程合集
<img src="/img/img_linux/vm22.png" alt="图片丢失了" width="300px" height="300px">
<img src="/img/img_linux/vm23.png" alt="图片丢失了" width="300px" height="300px">
<img src="/img/img_linux/vm24.png" alt="图片丢失了" width="300px" height="300px">
<img src="/img/img_linux/vm25.png" alt="图片丢失了" width="300px" height="300px">
<img src="/img/img_linux/vm26.png" alt="图片丢失了" width="300px" height="300px">
<img src="/img/img_linux/vm27.png" alt="图片丢失了" width="300px" height="300px">
<img src="/img/img_linux/vm28.png" alt="图片丢失了" width="300px" height="300px">
<img src="/img/img_linux/vm29.png" alt="图片丢失了" width="300px" height="300px">
<img src="/img/img_linux/vm30.png" alt="图片丢失了" width="300px" height="300px">
<img src="/img/img_linux/vm31.png" alt="图片丢失了" width="300px" height="300px">
<img src="/img/img_linux/vm32.png" alt="图片丢失了" width="300px" height="300px">
<img src="/img/img_linux/vm33.png" alt="图片丢失了" width="300px" height="300px">  

- 最后一步，关闭KDUMP（随意），设置一下Root密码（下面的的允许SSH登录打勾），最后点击安装静静等待坤时后，等待右下角的重启系统变蓝  
- 启动后，随便创建一个用户登陆，就安装好了。
<img src="/img/img_linux/vm34.png" alt="图片丢失了" width="300px" height="300px">
:::

# 配置SSH客户端

::: tip 什么是SSH?
- SSH就是一个黑窗口，你可以在里面输入命令，执行操作
- Linux本机自带的那个黑窗口叫终端，因为自带的终端并不好用，所以要用到ssh链接它替代本机终端。
:::

## 配置网络
::: info 网络模式选择 
- Vmware虚拟机有3种网络模式，这里选择最简单配置的`桥接模式`。
- 想捣鼓其他2种网络模式配置，参考我的B站教程 [→](https://www.bilibili.com/video/BV1d8JXz3Efe)
:::

::: details 图文教程合集
<img src="/img/img_linux/vm35.png" alt="图片丢失了" width="300px" height="300px">  

- linux网络配置，在右上角有线设置 (用root用户登录)  

<img src="/img/img_linux/vm36.png" alt="图片丢失了" width="300px" height="300px">
<img src="/img/img_linux/vm37.png" alt="图片丢失了" width="300px" height="300px">
<img src="/img/img_linux/vm38.png" alt="图片丢失了" width="300px" height="300px">

:::


## SSH连接

::: tip 提示
- 世面上SSh客户端非常之多，个人感觉好用的我推荐`Xshell` `MobaXterm` `Electerm`
- 这里用 `Electerm` 演示一下 [← Electerm下载](https://github.com/electerm)

:::
::: details 图文教程合集
<img src="/img/img_linux/ssh1.png" alt="图片丢失了" width="300px" height="300px">

<img src="/img/img_linux/ssh2.png" alt="图片丢失了" width="300px" height="300px">  

- 到这里显示这样就链接成功了  

<img src="/img/img_linux/ssh3.png" alt="图片丢失了" width="300px" height="300px">
:::