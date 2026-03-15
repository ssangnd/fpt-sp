root@phanpeak-tiks:~# df -h
Filesystem      Size  Used Avail Use% Mounted on
tmpfs           594M   61M  533M  11% /run
/dev/sda1        58G   10G   48G  18% /
tmpfs           2.9G     0  2.9G   0% /dev/shm
tmpfs           5.0M     0  5.0M   0% /run/lock
/dev/sda15      105M  6.1M   99M   6% /boot/efi
overlay          58G   10G   48G  18% /var/lib/docker/rootfs/overlayfs/e2c0c2815385ad727c11f9d641d4d7c3797abc2450c0b6da03c0959de1c8c723
overlay          58G   10G   48G  18% /var/lib/docker/rootfs/overlayfs/8e4dd2f2ce2b0539adf01fc04e24fdd3f4616bc2aa69dc2847a1a11e8ac1d341
overlay          58G   10G   48G  18% /var/lib/docker/rootfs/overlayfs/774d312359c4481b595f5f26fdbc89bae77ba060f0389760371b3a568e4c2331
tmpfs           594M  4.0K  594M   1% /run/user/0
root@phanpeak-tiks:~# free -m
               total        used        free      shared  buff/cache   available
Mem:            5933        1010         558          81        4363        4556
Swap:              0           0           0


# After
root@phananh-yxaf:~/gymcenter# df -h
Filesystem      Size  Used Avail Use% Mounted on
tmpfs           594M   61M  533M  11% /run
/dev/vda1        58G  6.5G   52G  12% /
tmpfs           2.9G     0  2.9G   0% /dev/shm
tmpfs           5.0M     0  5.0M   0% /run/lock
/dev/vda15      105M  6.1M   99M   6% /boot/efi
tmpfs           594M  4.0K  594M   1% /run/user/0
overlay          58G  6.5G   52G  12% /var/lib/docker/rootfs/overlayfs/0751b679e100da5343edf21f041b0ab4896d0d51fba8c2e4cf072ce7b1820fce
overlay          58G  6.5G   52G  12% /var/lib/docker/rootfs/overlayfs/cf3db6ac4c1a17e70a03d6660c3675cb4e32194e10a06d5f5af8493269d3d1a5
overlay          58G  6.5G   52G  12% /var/lib/docker/rootfs/overlayfs/c831340c81fbc725bb5fdd95618b9ff7223a78d907ab003a5d82ce0af373eb7b
root@phananh-yxaf:~/gymcenter# free -m 
               total        used        free      shared  buff/cache   available
Mem:            5933         945         188          74        4799        4629
Swap:              0           0           0
root@phananh-yxaf:~/gymcenter#
