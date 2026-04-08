---
layout: doc
---
# Docker概念

::: info 镜像（Docker image）
- 上一章提到，一个完整的镜像系统是由`bootfs`+`rootfs`组成的。
- 容器image镜像其实就是把`rootfs`打包到一起（镜像的本质就是一种压缩包），这个`rootfs`系统里包含了各种依赖文件，以及你的应用程序文件都在一起。例如打包成了一个centos,ubuntu操作系统，一般都是非常精简版的。
- 有这样一个问题，如果同时开多个相同容器，用到的镜像是同一个，那么底层的镜像`rootfs`是分开隔离的，还是共享的？  
答案是：`共享的`。这个实现就是用到了`UnionFS`（联合文件系统）。    
<img src="/img/img_docker/jgt3.webp" alt="图片丢失了" width="800px" height="300px">  
---
- **UnionFS**（联合文件系统）  
联合文件系统由多个层组成，每个层叫作一层 `layer`。可以对每一层文件系统设置三种权限，只读（readonly）、读写（readwrite）和写出（whiteout-able），但是 docker 镜像中每一层文件系统都是只读的。  

`lowerdir层`：挂载的是镜像层，init里放的是一些hosts、hostname、resolv.conf文件，因为每个容器启动
        肯能指定的网络，还有主机名都不一样，所以这些文件会单独挂载，docker引擎启动时候会动态修改保证每个容器
        的主机名等信息不一样  

`upperdir层`：是容器的可写层，改动的文件都在这里
 
`merged层`：`upperdir层`+`lowerdir层`的内容共同构成了merged的内容，一切以upperdir为准，没有的去lowerdir中要


<img src="/img/img_docker/jgt2.webp" alt="图片丢失了" width="800px" height="300px">  

:::
::: tip 配置文件
路径: `/etc/docker/daemon.json`
:::

```json

{
 "data-root": "/var/lib/docker",  // Docker数据储存目录
 "live-restore": true,  // 开启容器实时恢复，也就是说有些情况需要重启docker时候,容器不受影响不会挂
 "log-driver": "json-file",       // 日志格式，默认是json-file 
 "log-opts": {                    // 日志放在/var/lib/docker/containers/容器ID/容器ID-json.log文件中
  "max-file": "3",                // 日志文件数量，默认是3个
  "max-size": "10m"               // 日志文件大小，默认是10m    
 },
 "registry-mirrors": [  // 镜像加速地址
  "https://docker.xuanyuan.me",  //轩辕镜像仓库
  "https://docker.1ms.run",  //1ms镜像仓库
   "https://docker.aityp.com" //渡渡鸟镜像仓库
 ]
}

```

# Docker仓库
::: info 说明
- 顾名思义，Docker仓库就是存储很多Docker镜像的地方，有各种各样的镜像，例如`centos`、`ubuntu`、`alpine`、`nginx`等。

- Docker有个官方仓库 `docker hub`，地址是 `https://hub.docker.com/`。由于国内网络问题，几乎拉不下来镜像，建议使用国内的镜像加速地址。也就是上面的配置文件中的`registry-mirrors`。

- 还有一种方法是创建一个阿里云私有仓库，里面放一下自己的镜像。具体教程参考[国内Docker镜像配置→](/Tech_log/log/2026-1-13.md)
:::
