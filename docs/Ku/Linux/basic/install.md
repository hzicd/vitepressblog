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
<img src="/img/img_linux/vm1.webp" alt="图片丢失了" width="300px" height="300px">  
2. <img src="/img/img_linux/vm2.webp" alt="图片丢失了" width="300px" height="300px">  
3. <img src="/img/img_linux/vm3.webp" alt="图片丢失了" width="300px" height="300px">  
4. <img src="/img/img_linux/vm4.webp" alt="图片丢失了" width="300px" height="300px">  
5. <img src="/img/img_linux/vm5.webp" alt="图片丢失了" width="300px" height="300px">  
6. <img src="/img/img_linux/vm6.webp" alt="图片丢失了" width="300px" height="300px">  
- 其实到这里应该可以下载了，但下载的时候还让你填地址信息，后面等待审核通过才能下载！！！


:::

::: details 关于Vmware的汉化
- 鼠标右键vmware图标，选择“属性”，在“目标”最后面添加`--locale zh_CN`，注意双引号后面要有一个空格。点击下应用不报错，就成功了。图示如下：
<img src="/img/img_linux/vm7.webp" alt="图片丢失了" width="300px" height="300px">      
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

<img src="/img/img_linux/vm8.webp" alt="图片丢失了" width="300px" height="300px">      
<img src="/img/img_linux/vm9.webp" alt="图片丢失了" width="300px" height="300px">      
<img src="/img/img_linux/vm10.webp" alt="图片丢失了" width="300px" height="300px">      
<img src="/img/img_linux/vm11.webp" alt="图片丢失了" width="300px" height="300px">      
这里版本选择你下载镜像那个名字，如果找不到下拉到下面`其他Linux6.x内核 64位`
<img src="/img/img_linux/vm12.webp" alt="图片丢失了" width="300px" height="300px">

<img src="/img/img_linux/vm14.webp" alt="图片丢失了" width="300px" height="300px">
<img src="/img/img_linux/vm15.webp" alt="图片丢失了" width="300px" height="300px">
<img src="/img/img_linux/vm16.webp" alt="图片丢失了" width="300px" height="300px">
<img src="/img/img_linux/vm17.webp" alt="图片丢失了" width="300px" height="300px">
<img src="/img/img_linux/vm18.webp" alt="图片丢失了" width="300px" height="300px">
<img src="/img/img_linux/vm19.webp" alt="图片丢失了" width="300px" height="300px">
<img src="/img/img_linux/vm20.webp" alt="图片丢失了" width="300px" height="300px">
<img src="/img/img_linux/vm21.webp" alt="图片丢失了" width="300px" height="300px">  

- 最后无脑下一步起一个名字，点击完成就OK了。
:::  
## 安装Linux
::: details 图文教程合集
<img src="/img/img_linux/vm22.webp" alt="图片丢失了" width="300px" height="300px">
<img src="/img/img_linux/vm23.webp" alt="图片丢失了" width="300px" height="300px">
<img src="/img/img_linux/vm24.webp" alt="图片丢失了" width="300px" height="300px">
<img src="/img/img_linux/vm25.webp" alt="图片丢失了" width="300px" height="300px">
<img src="/img/img_linux/vm26.webp" alt="图片丢失了" width="300px" height="300px">
<img src="/img/img_linux/vm27.webp" alt="图片丢失了" width="300px" height="300px">
<img src="/img/img_linux/vm28.webp" alt="图片丢失了" width="300px" height="300px">
<img src="/img/img_linux/vm29.webp" alt="图片丢失了" width="300px" height="300px">
<img src="/img/img_linux/vm30.webp" alt="图片丢失了" width="300px" height="300px">
<img src="/img/img_linux/vm31.webp" alt="图片丢失了" width="300px" height="300px">
<img src="/img/img_linux/vm32.webp" alt="图片丢失了" width="300px" height="300px">
<img src="/img/img_linux/vm33.webp" alt="图片丢失了" width="300px" height="300px">  

- 最后一步，关闭KDUMP（随意），设置一下Root密码（下面的的允许SSH登录打勾），最后点击安装静静等待坤时后，等待右下角的重启系统变蓝  
- 启动后，随便创建一个用户登陆，就安装好了。
<img src="/img/img_linux/vm34.webp" alt="图片丢失了" width="300px" height="300px">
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
<img src="/img/img_linux/vm35.webp" alt="图片丢失了" width="300px" height="300px">  

- linux网络配置，在右上角有线设置 (用root用户登录)  

<img src="/img/img_linux/vm36.webp" alt="图片丢失了" width="300px" height="300px">
<img src="/img/img_linux/vm37.webp" alt="图片丢失了" width="300px" height="300px">
<img src="/img/img_linux/vm38.webp" alt="图片丢失了" width="300px" height="300px">

:::


## SSH连接

::: tip 提示
- 世面上SSh客户端非常之多，个人感觉好用的我推荐`Xshell` `MobaXterm` `Electerm`
- 这里用 `Electerm` 演示一下 [← Electerm下载](https://github.com/electerm)

:::
::: details 图文教程合集
<img src="/img/img_linux/ssh1.webp" alt="图片丢失了" width="300px" height="300px">

<img src="/img/img_linux/ssh2.webp" alt="图片丢失了" width="300px" height="300px">  

- 到这里显示这样就链接成功了  

<img src="/img/img_linux/ssh3.webp" alt="图片丢失了" width="300px" height="300px">
:::

::: warning 免密登录
- 无需密码登录，通过公钥实现连接
- 相关命令：`ssh-keygen` `ssh-copy-id`
:::

::: details 免密登陆原理
- 可以把私钥想象成一把`钥匙`，公钥想象成一把`锁`。想象钥匙开锁的场景。  

<img src="/img/img_linux/mianmi1.webp" alt="图片丢失了" width="500px" height="300px">

:::
```bash
# 1. 在本机电脑执行ssh-keygen命令，生成密钥对  # // [!code error]
C:\Users\Administrator>ssh-keygen    # // [!code error]
# 生成密钥对，下面提示信息直接默认回车，之后会生成两个文件，一个是私钥，一个是公钥
# 私钥不用管，主要是公钥
Generating public/private rsa key pair.
Enter file in which to save the key (C:\Users\Administrator/.ssh/id_rsa):  
Enter passphrase (empty for no passphrase):
Enter same passphrase again:
Your identification has been saved in C:\Users\Administrator/.ssh/id_rsa.     # 私钥路径
Your public key has been saved in C:\Users\Administrator/.ssh/id_rsa.pub.    # 公钥路径
The key fingerprint is:
SHA256:ZazErE/DnnRpGatGAMvnIH63Nz5/Ol6NcjXmz42+wxc administrator@WIN-6BM16DKLGLM
The key's randomart image is:
+---[RSA 3072]----+
|    .            |
|   . o o .       |
|  . + o + =      |
| . . + = + =     |
|  . . + S *   +  |
|   . . B *   * E |
|      . O . +.o .|
|       +...+. o+o|
|        .+++ .+++|
+----[SHA256]-----+    
```
```bash

# 2. 安装ssh-copy-id工具 （因为本机是windows，如果是linux，不需要安装，跳过这一步直接执行3步骤,挂上梯安）  // [!code error]
winget install --source winget axeprpr.SSHCopyID    # // [!code error]  

# 3. 将公钥上传到服务器上   // [!code error]
ssh-copy-id user@服务器IP # 我这里的user是root，服务器IP是192.168.73.64

# 2和3步骤目的是把公钥上传到服务器的~/.ssh/authorized_keys文件中  // [!code warning]
# 你完全可以手动登陆服务器找到这个文件把公钥内容复制到进去  // [!code warning]


# 4. 直接链接测试   // [!code error]
C:\Users\Administrator>ssh root@192.168.73.64
Web console: https://localhost:9090/ or https://192.168.73.64:9090/

Last login: Fri Apr  3 13:11:02 2026 from 192.168.73.62
Web console: https://localhost:9090/ or https://192.168.73.64:9090/

Last login: Fri Apr  3 13:11:02 2026 from 192.168.73.62
          __wgliliiligw_,              root@rocky
       _williiiiiiliilililw,           ----------
     _%iiiiiilililiiiiiiiiiii_         OS: Rocky Linux 10.0 (Red Quartz) x86_64
   .Qliiiililiiiiiiililililiilm.       Host: VMware Virtual Platform
  _iiiiiliiiiiililiiiiiiiiiiliil,      Kernel: Linux 6.12.0-55.39.1.el10_0.x86_64
 .lililiiilililiiiilililililiiiii,     Uptime: 8 hours, 55 mins
_liiiiiiliiiiiiiliiiiiF{iiiiiilili,    Packages: 1264 (rpm)
jliililiiilililiiili@`  ~ililiiiiiL    Shell: bash 5.2.26
iiiliiiiliiiiiiili>`      ~liililii    Display (Virtual-1): 1280x799 @ 60 Hz
liliiiliiilililii`         -9liiiil    Terminal: /dev/pts/2
iiiiiliiliiiiii~             "4lili    CPU: 2 x Intel(R) Core(TM) i5-9300H (2) @ 2.40 GHz
4ililiiiiilil~|      -w,       )4lf    GPU: VMware SVGA II Adapter
-liiiiililiF'       _liig,       )'    Memory: 1017.24 MiB / 3.54 GiB (28%)
 )iiiliii@`       _QIililig,           Swap: 0 B / 4.00 GiB (0%)
  )iiii>`       .Qliliiiililw          Disk (/): 2.10 GiB / 9.94 GiB (21%) - xfs
   )<>~       .mliiiiiliiiiiil,        Disk (/data): 719.25 MiB / 29.94 GiB (2%) - xfs
            _gllilililiililii~         Disk (/usr): 4.78 GiB / 9.94 GiB (48%) - xfs
           giliiiiiiiiiiiiT`           Disk (/var): 2.60 GiB / 11.94 GiB (22%) - xfs
          -^~$ililili@~~'              Local IP (ens160): 192.168.73.64/24
                                       Locale: C



root@rocky:~#
```

## 客户端免密登陆
<img src="/img/img_linux/mianmi.webp" alt="图片丢失了" width="500px" height="300px">


:::  tip 思考
- 如果5台Linux服务器，如何互相之间实现免密登录，免密传输,同步文件？
# 答案
- 本质上`ssh`登陆，`ftp`传输文件， `rsync`同步文件 ，`scp`传输文件，都是走的`ssh协议`，只需要打通`ssh`通道即可

1. 5台服务器同时执行`ssh-keygen`命令，生成自己密钥对  
2. 收集5台服务器的公钥`id_rsa.pub`文件，把公钥内容复制到一个命名为`authorized_keys`文件中
3. 把收集的`authorized_keys`替换每一台服务器的`~/.ssh/authorized_keys`文件

- 每台服务器都有5把锁，只需要开起一把锁就可以打通ssh通道，无需在意另外4把锁。
- 当然自己可以开自己的锁，自己链接自己（纯玩操作）
  

<img src="/img/img_linux/ssh4.webp" alt="图片丢失了" width="800px" height="300px">
:::