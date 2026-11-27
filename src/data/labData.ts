export interface VpcNetwork {
  id: string;
  name: string;
  mode: 'Auto' | 'Custom';
  subnetCount: number;
  mtu: number;
  bgpRoutingMode: 'REGIONAL' | 'GLOBAL';
  firewallRuleCount: number;
  purpose: string;
  subnets: SubnetSpec[];
}

export interface SubnetSpec {
  id: string;
  name: string;
  network: string;
  region: string;
  cidr: string;
  gateway: string;
  stackType: 'IPV4_ONLY';
  highlighted?: boolean;
}

export interface FirewallRule {
  name: string;
  network: string;
  direction: 'INGRESS' | 'EGRESS';
  priority: number;
  action: 'ALLOW' | 'DENY';
  protocols: string;
  sourceOrDest: string;
  origin: 'Lab Created' | 'Pre-existing';
}

export interface VmNic {
  nicName: string;
  linuxIf: string;
  network: string;
  subnet: string;
  subnetCidr: string;
  internalIp: string;
  externalIp: string;
  mac: string;
  isDefaultRoute: boolean;
}

export interface VmInstance {
  id: string;
  name: string;
  zone: string;
  region: string;
  machineType: string;
  vcpus: number;
  memoryGb: number;
  os: string;
  status: 'RUNNING';
  origin: 'Pre-existing' | 'Lab Created';
  nics: VmNic[];
  summary: string;
}

export interface ConnectivityResult {
  sourceId: string;
  targetId: string;
  mode: 'internal' | 'external' | 'dns';
  reachable: boolean;
  packetLoss: string;
  avgLatencyMs?: string;
  egressInterface: string;
  routeUsed: string;
  explanation: string;
  terminalOutput: string;
}

export interface ScreenshotItem {
  id: string;
  index: number;
  task: 'Task 1' | 'Task 2' | 'Task 3' | 'Task 4';
  timestamp: string;
  title: string;
  caption: string;
  src: string;
}

export const LAB_METADATA = {
  projectId: 'qwiklabs-gcp-01-e4e3535667ca',
  studentHandle: 'student-01-13b487927a6c',
  authorName: 'Muhammed Abdulazeez',
  githubUser: 'muhammedabdulazeez',
  repoName: 'working-with-multiple-vpc-networks-multi-nic-routing',
  labTitle: 'Working with multiple VPC networks',
  dateLabel: 'Nov 27, 2026',
  primaryRegion: 'us-central1',
  primaryZone: 'us-central1-c',
  secondaryRegion: 'asia-southeast1',
  secondaryZone: 'asia-southeast1-b',
};

export const VPC_NETWORKS: VpcNetwork[] = [
  {
    id: 'mynetwork',
    name: 'mynetwork',
    mode: 'Auto',
    subnetCount: 24,
    mtu: 1460,
    bgpRoutingMode: 'REGIONAL',
    firewallRuleCount: 5,
    purpose: 'Pre-existing auto-mode VPC spanning 24 regions; hosts mynet-us-vm and mynet-notus-vm.',
    subnets: [
      {
        id: 'mynetwork-us-central1',
        name: 'mynetwork',
        network: 'mynetwork',
        region: 'us-central1',
        cidr: '10.128.0.0/20',
        gateway: '10.128.0.1',
        stackType: 'IPV4_ONLY',
        highlighted: true,
      },
      {
        id: 'mynetwork-asia-southeast1',
        name: 'mynetwork',
        network: 'mynetwork',
        region: 'asia-southeast1',
        cidr: '10.148.0.0/20',
        gateway: '10.148.0.1',
        stackType: 'IPV4_ONLY',
        highlighted: true,
      },
      {
        id: 'mynetwork-europe-west1',
        name: 'mynetwork',
        network: 'mynetwork',
        region: 'europe-west1',
        cidr: '10.132.0.0/20',
        gateway: '10.132.0.1',
        stackType: 'IPV4_ONLY',
      },
    ],
  },
  {
    id: 'managementnet',
    name: 'managementnet',
    mode: 'Custom',
    subnetCount: 1,
    mtu: 1460,
    bgpRoutingMode: 'REGIONAL',
    firewallRuleCount: 1,
    purpose: 'Custom-mode VPC created via Cloud Console for isolated management workloads.',
    subnets: [
      {
        id: 'managementsubnet-us',
        name: 'managementsubnet-us',
        network: 'managementnet',
        region: 'us-central1',
        cidr: '10.130.0.0/20',
        gateway: '10.130.0.1',
        stackType: 'IPV4_ONLY',
        highlighted: true,
      },
    ],
  },
  {
    id: 'privatenet',
    name: 'privatenet',
    mode: 'Custom',
    subnetCount: 2,
    mtu: 1460,
    bgpRoutingMode: 'REGIONAL',
    firewallRuleCount: 1,
    purpose: 'Custom-mode VPC created via gcloud CLI with non-overlapping RFC 1918 ranges.',
    subnets: [
      {
        id: 'privatesubnet-us',
        name: 'privatesubnet-us',
        network: 'privatenet',
        region: 'us-central1',
        cidr: '172.16.0.0/24',
        gateway: '172.16.0.1',
        stackType: 'IPV4_ONLY',
        highlighted: true,
      },
      {
        id: 'privatesubnet-notus',
        name: 'privatesubnet-notus',
        network: 'privatenet',
        region: 'asia-southeast1',
        cidr: '172.20.0.0/20',
        gateway: '172.20.0.1',
        stackType: 'IPV4_ONLY',
        highlighted: true,
      },
    ],
  },
  {
    id: 'default',
    name: 'default',
    mode: 'Auto',
    subnetCount: 24,
    mtu: 1460,
    bgpRoutingMode: 'REGIONAL',
    firewallRuleCount: 7,
    purpose: 'Project baseline auto-mode VPC created automatically with every GCP project.',
    subnets: [
      {
        id: 'default-us-central1',
        name: 'default',
        network: 'default',
        region: 'us-central1',
        cidr: '10.128.0.0/20',
        gateway: '10.128.0.1',
        stackType: 'IPV4_ONLY',
      },
      {
        id: 'default-asia-southeast1',
        name: 'default',
        network: 'default',
        region: 'asia-southeast1',
        cidr: '10.148.0.0/20',
        gateway: '10.148.0.1',
        stackType: 'IPV4_ONLY',
      },
    ],
  },
];

export const FIREWALL_RULES: FirewallRule[] = [
  {
    name: 'managementnet-allow-icmp-ssh-rdp',
    network: 'managementnet',
    direction: 'INGRESS',
    priority: 1000,
    action: 'ALLOW',
    protocols: 'icmp, tcp:22',
    sourceOrDest: '0.0.0.0/0',
    origin: 'Lab Created',
  },
  {
    name: 'privatenet-allow-icmp-ssh-rdp',
    network: 'privatenet',
    direction: 'INGRESS',
    priority: 1000,
    action: 'ALLOW',
    protocols: 'icmp, tcp:22',
    sourceOrDest: '0.0.0.0/0',
    origin: 'Lab Created',
  },
  {
    name: 'mynetwork-allow-icmp',
    network: 'mynetwork',
    direction: 'INGRESS',
    priority: 1000,
    action: 'ALLOW',
    protocols: 'icmp',
    sourceOrDest: '0.0.0.0/0',
    origin: 'Pre-existing',
  },
  {
    name: 'mynetwork-allow-ssh',
    network: 'mynetwork',
    direction: 'INGRESS',
    priority: 1000,
    action: 'ALLOW',
    protocols: 'tcp:22',
    sourceOrDest: '0.0.0.0/0',
    origin: 'Pre-existing',
  },
  {
    name: 'mynetwork-allow-internal-egress',
    network: 'mynetwork',
    direction: 'EGRESS',
    priority: 900,
    action: 'ALLOW',
    protocols: 'all',
    sourceOrDest: 'Internal IP ranges',
    origin: 'Pre-existing',
  },
  {
    name: 'mynetwork-allow-http-https-dns-egress',
    network: 'mynetwork',
    direction: 'EGRESS',
    priority: 900,
    action: 'ALLOW',
    protocols: 'tcp:53,80,443; udp:53,123',
    sourceOrDest: '0.0.0.0/0',
    origin: 'Pre-existing',
  },
  {
    name: 'mynetwork-deny-all-egress',
    network: 'mynetwork',
    direction: 'EGRESS',
    priority: 1000,
    action: 'DENY',
    protocols: 'all',
    sourceOrDest: '0.0.0.0/0',
    origin: 'Pre-existing',
  },
  {
    name: 'default-allow-icmp',
    network: 'default',
    direction: 'INGRESS',
    priority: 65534,
    action: 'ALLOW',
    protocols: 'icmp',
    sourceOrDest: '0.0.0.0/0',
    origin: 'Pre-existing',
  },
  {
    name: 'default-allow-internal',
    network: 'default',
    direction: 'INGRESS',
    priority: 65534,
    action: 'ALLOW',
    protocols: 'tcp:0-65535, udp:0-65535, icmp',
    sourceOrDest: '10.128.0.0/9',
    origin: 'Pre-existing',
  },
  {
    name: 'default-allow-ssh',
    network: 'default',
    direction: 'INGRESS',
    priority: 65534,
    action: 'ALLOW',
    protocols: 'tcp:22',
    sourceOrDest: '0.0.0.0/0',
    origin: 'Pre-existing',
  },
  {
    name: 'default-allow-rdp',
    network: 'default',
    direction: 'INGRESS',
    priority: 65534,
    action: 'ALLOW',
    protocols: 'tcp:3389',
    sourceOrDest: '0.0.0.0/0',
    origin: 'Pre-existing',
  },
];

export const VM_INSTANCES: VmInstance[] = [
  {
    id: 'vm-appliance',
    name: 'vm-appliance',
    zone: 'us-central1-c',
    region: 'us-central1',
    machineType: 'e2-standard-4',
    vcpus: 4,
    memoryGb: 16,
    os: 'Debian GNU/Linux 13 (trixie)',
    status: 'RUNNING',
    origin: 'Lab Created',
    summary: 'Multi-NIC network appliance bridging privatenet, managementnet, and mynetwork via 3 dedicated interfaces.',
    nics: [
      {
        nicName: 'nic0',
        linuxIf: 'ens4',
        network: 'privatenet',
        subnet: 'privatesubnet-us',
        subnetCidr: '172.16.0.0/24',
        internalIp: '172.16.0.3',
        externalIp: '34.71.117.28',
        mac: '42:01:ac:10:00:03',
        isDefaultRoute: true,
      },
      {
        nicName: 'nic1',
        linuxIf: 'ens5',
        network: 'managementnet',
        subnet: 'managementsubnet-us',
        subnetCidr: '10.130.0.0/20',
        internalIp: '10.130.0.3',
        externalIp: '35.224.170.77',
        mac: '42:01:0a:82:00:03',
        isDefaultRoute: false,
      },
      {
        nicName: 'nic2',
        linuxIf: 'ens6',
        network: 'mynetwork',
        subnet: 'mynetwork',
        subnetCidr: '10.128.0.0/20',
        internalIp: '10.128.0.3',
        externalIp: '34.67.232.114',
        mac: '42:01:0a:80:00:03',
        isDefaultRoute: false,
      },
    ],
  },
  {
    id: 'mynet-us-vm',
    name: 'mynet-us-vm',
    zone: 'us-central1-c',
    region: 'us-central1',
    machineType: 'e2-medium',
    vcpus: 2,
    memoryGb: 4,
    os: 'Debian GNU/Linux',
    status: 'RUNNING',
    origin: 'Pre-existing',
    summary: 'US host in mynetwork (us-central1); used to prove cross-region intra-VPC reachability vs cross-VPC isolation.',
    nics: [
      {
        nicName: 'nic0',
        linuxIf: 'ens4',
        network: 'mynetwork',
        subnet: 'mynetwork',
        subnetCidr: '10.128.0.0/20',
        internalIp: '10.128.0.2',
        externalIp: '35.255.173.113',
        mac: '42:01:0a:80:00:02',
        isDefaultRoute: true,
      },
    ],
  },
  {
    id: 'mynet-notus-vm',
    name: 'mynet-notus-vm',
    zone: 'asia-southeast1-b',
    region: 'asia-southeast1',
    machineType: 'e2-medium',
    vcpus: 2,
    memoryGb: 4,
    os: 'Debian GNU/Linux',
    status: 'RUNNING',
    origin: 'Pre-existing',
    summary: 'Non-US host in mynetwork (asia-southeast1); unreachable from vm-appliance internal IP due to ens4 default route.',
    nics: [
      {
        nicName: 'nic0',
        linuxIf: 'ens4',
        network: 'mynetwork',
        subnet: 'mynetwork',
        subnetCidr: '10.148.0.0/20',
        internalIp: '10.148.0.2',
        externalIp: '34.21.174.221',
        mac: '42:01:0a:94:00:02',
        isDefaultRoute: true,
      },
    ],
  },
  {
    id: 'managementnet-us-vm',
    name: 'managementnet-us-vm',
    zone: 'us-central1-c',
    region: 'us-central1',
    machineType: 'e2-medium',
    vcpus: 2,
    memoryGb: 4,
    os: 'Debian GNU/Linux',
    status: 'RUNNING',
    origin: 'Lab Created',
    summary: 'Management plane VM in managementsubnet-us; isolated from mynet-us-vm despite sharing us-central1-c.',
    nics: [
      {
        nicName: 'nic0',
        linuxIf: 'ens4',
        network: 'managementnet',
        subnet: 'managementsubnet-us',
        subnetCidr: '10.130.0.0/20',
        internalIp: '10.130.0.2',
        externalIp: '35.253.105.55',
        mac: '42:01:0a:82:00:02',
        isDefaultRoute: true,
      },
    ],
  },
  {
    id: 'privatenet-us-vm',
    name: 'privatenet-us-vm',
    zone: 'us-central1-c',
    region: 'us-central1',
    machineType: 'e2-medium',
    vcpus: 2,
    memoryGb: 4,
    os: 'Debian GNU/Linux',
    status: 'RUNNING',
    origin: 'Lab Created',
    summary: 'Private subnet VM in privatesubnet-us (172.16.0.0/24); directly reachable by hostname from vm-appliance.',
    nics: [
      {
        nicName: 'nic0',
        linuxIf: 'ens4',
        network: 'privatenet',
        subnet: 'privatesubnet-us',
        subnetCidr: '172.16.0.0/24',
        internalIp: '172.16.0.2',
        externalIp: '34.70.238.122',
        mac: '42:01:ac:10:00:02',
        isDefaultRoute: true,
      },
    ],
  },
];

export const VM_APPLIANCE_ROUTES = [
  { destination: 'default', gateway: '172.16.0.1', dev: 'ens4', src: '172.16.0.3', metric: 100, vpc: 'privatenet' },
  { destination: '10.128.0.0/20', gateway: '10.128.0.1', dev: 'ens6', src: '10.128.0.3', metric: 100, vpc: 'mynetwork' },
  { destination: '10.130.0.0/20', gateway: '10.130.0.1', dev: 'ens5', src: '10.130.0.3', metric: 100, vpc: 'managementnet' },
  { destination: '172.16.0.0/24', gateway: '172.16.0.1', dev: 'ens4', src: '172.16.0.3', metric: 100, vpc: 'privatenet' },
  { destination: '169.254.169.254', gateway: 'direct', dev: 'ens4/5/6', src: 'link-local', metric: 100, vpc: 'Metadata' },
];

export const VM_APPLIANCE_IFCONFIG = `ens4: flags=4163<UP,BROADCAST,RUNNING,MULTICAST>  mtu 1460
        inet 172.16.0.3  netmask 255.255.255.255  broadcast 0.0.0.0
        ether 42:01:ac:10:00:03  txqueuelen 1000  (Ethernet)
        RX packets 1273  bytes 370543 (361.8 KiB)

ens5: flags=4163<UP,BROADCAST,RUNNING,MULTICAST>  mtu 1460
        inet 10.130.0.3  netmask 255.255.255.255  broadcast 0.0.0.0
        ether 42:01:0a:82:00:03  txqueuelen 1000  (Ethernet)
        RX packets 110  bytes 8076 (7.8 KiB)

ens6: flags=4163<UP,BROADCAST,RUNNING,MULTICAST>  mtu 1460
        inet 10.128.0.3  netmask 255.255.255.255  broadcast 0.0.0.0
        ether 42:01:0a:80:00:03  txqueuelen 1000  (Ethernet)
        RX packets 64  bytes 4340 (4.2 KiB)`;

export function evaluateConnectivity(
  sourceId: string,
  targetId: string,
  mode: 'internal' | 'external' | 'dns'
): ConnectivityResult {
  const srcVm = VM_INSTANCES.find((v) => v.id === sourceId)!;
  const dstVm = VM_INSTANCES.find((v) => v.id === targetId)!;

  if (sourceId === targetId) {
    const ip = mode === 'external' ? srcVm.nics[0].externalIp : srcVm.nics[0].internalIp;
    return {
      sourceId,
      targetId,
      mode,
      reachable: true,
      packetLoss: '0%',
      avgLatencyMs: '0.080 ms',
      egressInterface: 'lo / ' + srcVm.nics[0].linuxIf,
      routeUsed: `local ${ip}`,
      explanation: `Loopback / self-interface check on ${srcVm.name} (${ip}) succeeds immediately.`,
      terminalOutput: `student-01-13b487927a6c@${srcVm.name}:~$ ping -c 3 ${ip}
PING ${ip} (${ip}) 56(84) bytes of data.
64 bytes from ${ip}: icmp_seq=1 ttl=64 time=0.052 ms
64 bytes from ${ip}: icmp_seq=2 ttl=64 time=0.048 ms
64 bytes from ${ip}: icmp_seq=3 ttl=64 time=0.141 ms

--- ${ip} ping statistics ---
3 packets transmitted, 3 received, 0% packet loss, time 2049ms`,
    };
  }

  if (mode === 'external') {
    const targetExt = dstVm.nics[0].externalIp;
    // Note: mynetwork has mynetwork-deny-all-egress (priority 1000) which blocks outbound ICMP to public IPs from mynetwork VMs as observed in screenshot 10-39-37!
    const blockedByMynetworkEgress = srcVm.id === 'mynet-us-vm' || srcVm.id === 'mynet-notus-vm';
    if (blockedByMynetworkEgress) {
      return {
        sourceId,
        targetId,
        mode,
        reachable: false,
        packetLoss: '100%',
        egressInterface: `${srcVm.nics[0].linuxIf} (${srcVm.nics[0].network})`,
        routeUsed: `default via ${srcVm.nics[0].network} gateway (blocked by mynetwork-deny-all-egress)`,
        explanation: `As observed in the lab SSH capture, ${srcVm.name} in mynetwork has an explicit egress deny rule (mynetwork-deny-all-egress, priority 1000) permitting only TCP 53/80/443 and UDP 53/123 externally, dropping outbound public ICMP to ${targetExt}.`,
        terminalOutput: `student-01-13b487927a6c@${srcVm.name}:~$ ping -c 3 ${targetExt}
PING ${targetExt} (${targetExt}) 56(84) bytes of data.

--- ${targetExt} ping statistics ---
3 packets transmitted, 0 received, 100% packet loss, time 2030ms`,
      };
    }

    return {
      sourceId,
      targetId,
      mode,
      reachable: true,
      packetLoss: '0%',
      avgLatencyMs: dstVm.region === srcVm.region ? '1.85 ms' : '152.40 ms',
      egressInterface: `${srcVm.nics[0].linuxIf} (${srcVm.nics[0].network})`,
      routeUsed: `default via ${srcVm.nics[0].subnet} gateway -> Internet Gateway -> ${targetExt}`,
      explanation: `Public ICMP reaches ${dstVm.name} (${targetExt}) over the Internet Gateway because ${dstVm.nics[0].network} has an ingress ALLOW rule for icmp from 0.0.0.0/0.`,
      terminalOutput: `student-01-13b487927a6c@${srcVm.name}:~$ ping -c 3 ${targetExt}
PING ${targetExt} (${targetExt}) 56(84) bytes of data.
64 bytes from ${targetExt}: icmp_seq=1 ttl=56 time=1.84 ms
64 bytes from ${targetExt}: icmp_seq=2 ttl=56 time=1.86 ms
64 bytes from ${targetExt}: icmp_seq=3 ttl=56 time=1.85 ms

--- ${targetExt} ping statistics ---
3 packets transmitted, 3 received, 0% packet loss, time 2003ms`,
    };
  }

  if (mode === 'dns') {
    const hostname = dstVm.name;
    // Internal DNS resolves to nic0 of the target VM within the source VM's primary VPC
    const srcPrimaryNet = srcVm.nics[0].network;
    const dstNic0 = dstVm.nics[0];
    if (srcPrimaryNet === dstNic0.network && srcVm.region === dstVm.region) {
      return {
        sourceId,
        targetId,
        mode,
        reachable: true,
        packetLoss: '0%',
        avgLatencyMs: '1.27 ms',
        egressInterface: `${srcVm.nics[0].linuxIf} (${srcPrimaryNet})`,
        routeUsed: `${dstNic0.subnetCidr} via ${srcVm.nics[0].linuxIf}`,
        explanation: `Internal Cloud DNS resolves "${hostname}" to its primary interface nic0 (${dstNic0.internalIp}) on ${dstNic0.network}. Because ${srcVm.name} shares ${srcPrimaryNet}, the ping succeeds.`,
        terminalOutput: `student-01-13b487927a6c@${srcVm.name}:~$ ping -c 3 ${hostname}
PING ${hostname}.${dstVm.zone}.c.qwiklabs-gcp-01-e4e3535667ca.internal (${dstNic0.internalIp}) 56(84) bytes of data.
64 bytes from ${hostname}.${dstVm.zone}.c.qwiklabs-gcp-01-e4e3535667ca.internal (${dstNic0.internalIp}): icmp_seq=1 ttl=64 time=3.01 ms
64 bytes from ${hostname}.${dstVm.zone}.c.qwiklabs-gcp-01-e4e3535667ca.internal (${dstNic0.internalIp}): icmp_seq=2 ttl=64 time=0.407 ms
64 bytes from ${hostname}.${dstVm.zone}.c.qwiklabs-gcp-01-e4e3535667ca.internal (${dstNic0.internalIp}): icmp_seq=3 ttl=64 time=0.402 ms

--- ${hostname}.${dstVm.zone}.c.qwiklabs-gcp-01-e4e3535667ca.internal ping statistics ---
3 packets transmitted, 3 received, 0% packet loss, time 2013ms`,
      };
    }

    if (srcPrimaryNet === dstNic0.network && srcVm.id !== 'vm-appliance') {
      return {
        sourceId,
        targetId,
        mode,
        reachable: true,
        packetLoss: '0%',
        avgLatencyMs: '148.20 ms',
        egressInterface: `${srcVm.nics[0].linuxIf} (${srcPrimaryNet})`,
        routeUsed: `VPC internal cross-region route -> ${dstNic0.internalIp}`,
        explanation: `Internal DNS resolves "${hostname}" to ${dstNic0.internalIp} inside ${srcPrimaryNet}. VPC routing spans regions automatically.`,
        terminalOutput: `student-01-13b487927a6c@${srcVm.name}:~$ ping -c 3 ${hostname}
PING ${hostname}.${dstVm.zone}.c.qwiklabs-gcp-01-e4e3535667ca.internal (${dstNic0.internalIp}) 56(84) bytes of data.
64 bytes from ${dstNic0.internalIp}: icmp_seq=1 ttl=64 time=148 ms
64 bytes from ${dstNic0.internalIp}: icmp_seq=2 ttl=64 time=148 ms
64 bytes from ${dstNic0.internalIp}: icmp_seq=3 ttl=64 time=148 ms

--- ping statistics ---
3 packets transmitted, 3 received, 0% packet loss`,
      };
    }

    return {
      sourceId,
      targetId,
      mode,
      reachable: false,
      packetLoss: '100%',
      egressInterface: `${srcVm.nics[0].linuxIf} (${srcPrimaryNet})`,
      routeUsed: `DNS scoped to primary VPC (${srcPrimaryNet})`,
      explanation: `Internal Cloud DNS only resolves instances whose primary interface (nic0) resides on the querying interface's VPC (${srcPrimaryNet}). "${hostname}" has nic0 on ${dstNic0.network}, so DNS lookup/routing fails from ${srcVm.name}.`,
      terminalOutput: `student-01-13b487927a6c@${srcVm.name}:~$ ping -c 3 ${hostname}
ping: ${hostname}: Temporary failure in name resolution`,
    };
  }

  // mode === 'internal'
  // Check if any NIC on srcVm shares the exact subnet OR same VPC (if single NIC or non-appliance)
  const matchingPair = srcVm.nics.find((sNic) =>
    dstVm.nics.some((dNic) => dNic.network === sNic.network)
  );

  if (!matchingPair) {
    return {
      sourceId,
      targetId,
      mode,
      reachable: false,
      packetLoss: '100%',
      egressInterface: `${srcVm.nics[0].linuxIf} (${srcVm.nics[0].network})`,
      routeUsed: `default via ${srcVm.nics[0].subnet} gateway (isolated VPC)`,
      explanation: `100% packet loss: ${srcVm.name} (${srcVm.nics[0].network}) and ${dstVm.name} (${dstVm.nics[0].network}) belong to separate VPC networks. Even though both reside in ${srcVm.zone}, VPC networks are isolated private domains without peering or VPN.`,
      terminalOutput: `student-01-13b487927a6c@${srcVm.name}:~$ ping -c 3 ${dstVm.nics[0].internalIp}
PING ${dstVm.nics[0].internalIp} (${dstVm.nics[0].internalIp}) 56(84) bytes of data.

--- ${dstVm.nics[0].internalIp} ping statistics ---
3 packets transmitted, 0 received, 100% packet loss, time 2029ms`,
    };
  }

  // Special multi-NIC routing behavior on vm-appliance!
  if (srcVm.id === 'vm-appliance') {
    const targetNic = dstVm.nics[0];
    const directNic = srcVm.nics.find((n) => n.subnet === targetNic.subnet && n.network === targetNic.network);
    if (directNic) {
      const latency =
        dstVm.id === 'privatenet-us-vm'
          ? '0.972 ms'
          : dstVm.id === 'managementnet-us-vm'
          ? '0.928 ms'
          : '1.060 ms';
      return {
        sourceId,
        targetId,
        mode,
        reachable: true,
        packetLoss: '0%',
        avgLatencyMs: latency,
        egressInterface: `${directNic.linuxIf} (${directNic.nicName} · ${directNic.network})`,
        routeUsed: `${directNic.subnetCidr} via ${directNic.internalIp.replace(/\.\d+$/, '.1')} dev ${directNic.linuxIf}`,
        explanation: `Directly connected subnet match! vm-appliance routes traffic to ${targetNic.internalIp} out of ${directNic.linuxIf} (${directNic.nicName}) directly onto ${directNic.subnet} (${directNic.subnetCidr}).`,
        terminalOutput: `student-01-13b487927a6c@vm-appliance:~$ ping -c 3 ${targetNic.internalIp}
PING ${targetNic.internalIp} (${targetNic.internalIp}) 56(84) bytes of data.
64 bytes from ${targetNic.internalIp}: icmp_seq=1 ttl=64 time=1.85 ms
64 bytes from ${targetNic.internalIp}: icmp_seq=2 ttl=64 time=0.442 ms
64 bytes from ${targetNic.internalIp}: icmp_seq=3 ttl=64 time=0.493 ms

--- ${targetNic.internalIp} ping statistics ---
3 packets transmitted, 3 received, 0% packet loss, time 2024ms`,
      };
    }

    // vm-appliance -> mynet-notus-vm (10.148.0.2)
    return {
      sourceId,
      targetId,
      mode,
      reachable: false,
      packetLoss: '100%',
      egressInterface: 'ens4 (nic0 · privatenet default route)',
      routeUsed: 'default via 172.16.0.1 dev ens4 proto dhcp src 172.16.0.3',
      explanation: `Multi-NIC default route trap! Although vm-appliance has ens6 in mynetwork (10.128.0.0/20), mynet-notus-vm sits in 10.148.0.0/20 (asia-southeast1), which is NOT in the local subnet route table. Packets fall back to the single default route via ens4 (privatenet) and are dropped.`,
      terminalOutput: `student-01-13b487927a6c@vm-appliance:~$ ping -c 3 10.148.0.2
PING 10.148.0.2 (10.148.0.2) 56(84) bytes of data.

--- 10.148.0.2 ping statistics ---
3 packets transmitted, 0 received, 100% packet loss, time 2040ms`,
    };
  }

  // dstVm is vm-appliance from a single-NIC VM
  const targetMatchingNic = dstVm.nics.find((n) => n.network === srcVm.nics[0].network && n.subnet === srcVm.nics[0].subnet);
  if (dstVm.id === 'vm-appliance' && !targetMatchingNic) {
    // e.g., mynet-notus-vm -> vm-appliance (10.128.0.3) would reach ens6, but return traffic uses ens4 default route!
    const applianceNic = dstVm.nics.find((n) => n.network === srcVm.nics[0].network)!;
    return {
      sourceId,
      targetId,
      mode,
      reachable: false,
      packetLoss: '100%',
      egressInterface: `${srcVm.nics[0].linuxIf} (${srcVm.nics[0].network})`,
      routeUsed: `Asymmetric return via vm-appliance ens4 default route (172.16.0.1)`,
      explanation: `Asymmetric routing drop: ${srcVm.name} (${srcVm.nics[0].internalIp}) reaches vm-appliance nic2 (${applianceNic.internalIp}), but vm-appliance has no route for ${srcVm.nics[0].subnetCidr} and sends replies out ens4 (privatenet) unless policy routing is configured.`,
      terminalOutput: `student-01-13b487927a6c@${srcVm.name}:~$ ping -c 3 ${applianceNic.internalIp}
PING ${applianceNic.internalIp} (${applianceNic.internalIp}) 56(84) bytes of data.

--- ${applianceNic.internalIp} ping statistics ---
3 packets transmitted, 0 received, 100% packet loss, time 2032ms`,
    };
  }

  const targetIp =
    dstVm.id === 'vm-appliance'
      ? dstVm.nics.find((n) => n.network === srcVm.nics[0].network)!.internalIp
      : dstVm.nics[0].internalIp;

  const crossRegion = srcVm.region !== dstVm.region;
  return {
    sourceId,
    targetId,
    mode,
    reachable: true,
    packetLoss: '0%',
    avgLatencyMs: crossRegion ? '148.60 ms' : '0.420 ms',
    egressInterface: `${srcVm.nics[0].linuxIf} (${srcVm.nics[0].network})`,
    routeUsed: crossRegion
      ? `${dstVm.nics[0].subnetCidr} via VPC global backbone -> ${targetIp}`
      : `${srcVm.nics[0].subnetCidr} -> ${targetIp}`,
    explanation: crossRegion
      ? `Cross-region intra-VPC communication succeeds! Even across continents (${srcVm.region} to ${dstVm.region}), VMs in ${srcVm.nics[0].network} route internally over Google's private backbone.`
      : `Intra-VPC local subnet communication between ${srcVm.name} and ${dstVm.name} succeeds with sub-millisecond latency.`,
    terminalOutput: `student-01-13b487927a6c@${srcVm.name}:~$ ping -c 3 ${targetIp}
PING ${targetIp} (${targetIp}) 56(84) bytes of data.
64 bytes from ${targetIp}: icmp_seq=1 ttl=64 time=${crossRegion ? '148.4' : '0.45'} ms
64 bytes from ${targetIp}: icmp_seq=2 ttl=64 time=${crossRegion ? '148.7' : '0.41'} ms
64 bytes from ${targetIp}: icmp_seq=3 ttl=64 time=${crossRegion ? '148.6' : '0.40'} ms

--- ${targetIp} ping statistics ---
3 packets transmitted, 3 received, 0% packet loss`,
  };
}

export const LAB_SCREENSHOTS: ScreenshotItem[] = [
  {
    id: 's01',
    index: 1,
    task: 'Task 1',
    timestamp: '10:00:46',
    title: 'Initial VPC Networks State',
    caption: 'Baseline GCP project showing pre-existing default and mynetwork auto-mode VPCs (24 subnets each).',
    src: '/assets/aistudio/Screenshot_From_2026-11-27_10-00-46_b4a3a1f7.png',
  },
  {
    id: 's02',
    index: 2,
    task: 'Task 1',
    timestamp: '10:02:16',
    title: 'Reference Multi-VPC Architecture Diagram',
    caption: 'Target architecture connecting mynetwork, managementnet, and privatenet via multi-NIC vm-appliance.',
    src: '/assets/aistudio/Screenshot_From_2026-11-27_10-02-16_2b443435.png',
  },
  {
    id: 's03',
    index: 3,
    task: 'Task 1',
    timestamp: '10:03:25',
    title: 'Create managementnet & managementsubnet-us',
    caption: 'Configuring custom subnet managementsubnet-us in us-central1 (Iowa) with CIDR 10.130.0.0/20.',
    src: '/assets/aistudio/Screenshot_From_2026-11-27_10-03-25_9c255308.png',
  },
  {
    id: 's04',
    index: 4,
    task: 'Task 1',
    timestamp: '10:05:41',
    title: 'managementnet Created in Console',
    caption: 'managementnet listed as Custom mode with 1 subnet alongside default and mynetwork.',
    src: '/assets/aistudio/Screenshot_From_2026-11-27_10-05-41_fdfd5913.png',
  },
  {
    id: 's05',
    index: 5,
    task: 'Task 1',
    timestamp: '10:07:14',
    title: 'Create privatenet & privatesubnet-us (CLI)',
    caption: 'Cloud Shell execution creating privatenet (--subnet-mode=custom) and privatesubnet-us (172.16.0.0/24).',
    src: '/assets/aistudio/Screenshot_From_2026-11-27_10-07-14_dd74b47d.png',
  },
  {
    id: 's06',
    index: 6,
    task: 'Task 1',
    timestamp: '10:08:00',
    title: 'Create privatesubnet-notus in asia-southeast1',
    caption: 'Adding secondary non-US custom subnet privatesubnet-notus with CIDR 172.20.0.0/20.',
    src: '/assets/aistudio/Screenshot_From_2026-11-27_10-08-00_2e2c4585.png',
  },
  {
    id: 's07',
    index: 7,
    task: 'Task 1',
    timestamp: '10:08:47',
    title: 'Verify Networks via gcloud CLI',
    caption: 'gcloud compute networks list showing default (AUTO), managementnet (CUSTOM), mynetwork (AUTO), and privatenet (CUSTOM).',
    src: '/assets/aistudio/Screenshot_From_2026-11-27_10-08-47_cd5f885f.png',
  },
  {
    id: 's08',
    index: 8,
    task: 'Task 1',
    timestamp: '10:09:36',
    title: 'List Subnets Sorted by Network (Part 1)',
    caption: 'gcloud compute networks subnets list --sort-by=NETWORK displaying auto-created default subnets.',
    src: '/assets/aistudio/Screenshot_From_2026-11-27_10-09-36_86a89151.png',
  },
  {
    id: 's09',
    index: 9,
    task: 'Task 1',
    timestamp: '10:09:38',
    title: 'List Subnets Sorted by Network (Part 2)',
    caption: 'Subnet listing across asia-southeast1, us-east4, australia-southeast1, and europe-west3.',
    src: '/assets/aistudio/Screenshot_From_2026-11-27_10-09-38_9500559f.png',
  },
  {
    id: 's10',
    index: 10,
    task: 'Task 1',
    timestamp: '10:09:42',
    title: 'List Subnets Sorted by Network (Part 3)',
    caption: 'Subnet listing across Middle East and European auto-mode regions.',
    src: '/assets/aistudio/Screenshot_From_2026-11-27_10-09-42_36f7817d.png',
  },
  {
    id: 's11',
    index: 11,
    task: 'Task 1',
    timestamp: '10:09:46',
    title: 'Custom Subnets Verified in CLI',
    caption: 'End of subnet output confirming privatesubnet-us (us-central1) and privatesubnet-notus (asia-southeast1).',
    src: '/assets/aistudio/Screenshot_From_2026-11-27_10-09-46_14105cca.png',
  },
  {
    id: 's12',
    index: 12,
    task: 'Task 1',
    timestamp: '10:10:22',
    title: 'All 4 VPC Networks Verified in Console',
    caption: 'Console VPC networks table confirming custom subnet counts: managementnet (1) and privatenet (2).',
    src: '/assets/aistudio/Screenshot_From_2026-11-27_10-10-22_a1da874f.png',
  },
  {
    id: 's13',
    index: 13,
    task: 'Task 1',
    timestamp: '10:11:21',
    title: 'Firewall Rule Setup for managementnet',
    caption: 'Configuring managementnet-allow-icmp-ssh-rdp (Ingress, Allow, Priority 1000).',
    src: '/assets/aistudio/Screenshot_From_2026-11-27_10-11-21_25fe3df2.png',
  },
  {
    id: 's14',
    index: 14,
    task: 'Task 1',
    timestamp: '10:12:44',
    title: 'Firewall TCP Port 22 Configuration',
    caption: 'Specifying TCP port 22 for SSH ingress in managementnet-allow-icmp-ssh-rdp.',
    src: '/assets/aistudio/Screenshot_From_2026-11-27_10-12-44_a3997a5c.png',
  },
  {
    id: 's15',
    index: 15,
    task: 'Task 1',
    timestamp: '10:13:01',
    title: 'Firewall ICMP Protocol Configuration',
    caption: 'Adding icmp under Other protocols prior to creating the managementnet firewall rule.',
    src: '/assets/aistudio/Screenshot_From_2026-11-27_10-13-01_bcff2204.png',
  },
  {
    id: 's16',
    index: 16,
    task: 'Task 1',
    timestamp: '10:14:20',
    title: 'Create privatenet Firewall Rule (CLI)',
    caption: 'gcloud compute firewall-rules create privatenet-allow-icmp-ssh-rdp allowing icmp and tcp:22 from 0.0.0.0/0.',
    src: '/assets/aistudio/Screenshot_From_2026-11-27_10-14-20_aeaa720f.png',
  },
  {
    id: 's17',
    index: 17,
    task: 'Task 1',
    timestamp: '10:14:42',
    title: 'List Firewall Rules (Part 1)',
    caption: 'gcloud compute firewall-rules list --sort-by=NETWORK showing default VPC rules.',
    src: '/assets/aistudio/Screenshot_From_2026-11-27_10-14-42_8b45223f.png',
  },
  {
    id: 's18',
    index: 18,
    task: 'Task 1',
    timestamp: '10:14:46',
    title: 'List Firewall Rules (Part 2)',
    caption: 'Output confirming mynetwork egress/ingress rules and privatenet-allow-icmp-ssh-rdp.',
    src: '/assets/aistudio/Screenshot_From_2026-11-27_10-14-46_d6fed48c.png',
  },
  {
    id: 's19',
    index: 19,
    task: 'Task 1',
    timestamp: '10:16:01',
    title: 'Firewall Policies Console Verification',
    caption: 'Network Security console listing all 13 active ingress and egress firewall rules across VPCs.',
    src: '/assets/aistudio/Screenshot_From_2026-11-27_10-16-01_7e6484c4.png',
  },
  {
    id: 's20',
    index: 20,
    task: 'Task 2',
    timestamp: '10:17:06',
    title: 'Initial Compute Engine VM Instances',
    caption: 'Pre-created mynet-notus-vm (10.148.0.2, asia-southeast1-b) and mynet-us-vm (10.128.0.2, us-central1-c).',
    src: '/assets/aistudio/Screenshot_From_2026-11-27_10-17-06_a4e9bc89.png',
  },
  {
    id: 's21',
    index: 21,
    task: 'Task 2',
    timestamp: '10:18:01',
    title: 'Create managementnet-us-vm Instance',
    caption: 'Configuring managementnet-us-vm in us-central1-c with e2-medium machine type.',
    src: '/assets/aistudio/Screenshot_From_2026-11-27_10-18-01_3d5d4d6e.png',
  },
  {
    id: 's22',
    index: 22,
    task: 'Task 2',
    timestamp: '10:31:20',
    title: 'managementnet-us-vm Running',
    caption: 'VM instances table displaying managementnet-us-vm (10.130.0.2 / 35.253.105.55).',
    src: '/assets/aistudio/Screenshot_From_2026-11-27_10-31-20_907fe527.png',
  },
  {
    id: 's23',
    index: 23,
    task: 'Task 2',
    timestamp: '10:31:54',
    title: 'Create privatenet-us-vm via CLI',
    caption: 'Cloud Shell creating privatenet-us-vm in us-central1-c on privatesubnet-us (172.16.0.2).',
    src: '/assets/aistudio/Screenshot_From_2026-11-27_10-31-54_0b6e4517.png',
  },
  {
    id: 's24',
    index: 24,
    task: 'Task 2',
    timestamp: '10:32:14',
    title: 'All 4 Single-NIC VMs Listed by Zone',
    caption: 'gcloud compute instances list --sort-by=ZONE verifying IPs across asia-southeast1-b and us-central1-c.',
    src: '/assets/aistudio/Screenshot_From_2026-11-27_10-32-14_9f6353e8.png',
  },
  {
    id: 's25',
    index: 25,
    task: 'Task 3',
    timestamp: '10:39:37',
    title: 'Connectivity Tests from mynet-us-vm',
    caption: 'SSH session showing 100% loss pinging managementnet-us-vm (10.130.0.2) and 0% loss on 10.128.0.2.',
    src: '/assets/aistudio/Screenshot_From_2026-11-27_10-39-37_b5442a28.png',
  },
  {
    id: 's26',
    index: 26,
    task: 'Task 4',
    timestamp: '10:40:41',
    title: 'Create Multi-NIC vm-appliance',
    caption: 'Provisioning vm-appliance in us-central1-c with E2 series configuration.',
    src: '/assets/aistudio/Screenshot_From_2026-11-27_10-40-41_3c4d3387.png',
  },
  {
    id: 's27',
    index: 27,
    task: 'Task 4',
    timestamp: '10:41:34',
    title: 'Configure nic0 on privatenet',
    caption: 'Setting primary interface nic0 to privatenet / privatesubnet-us (172.16.0.0/24).',
    src: '/assets/aistudio/Screenshot_From_2026-11-27_10-41-34_386f8a66.png',
  },
  {
    id: 's28',
    index: 28,
    task: 'Task 4',
    timestamp: '10:42:30',
    title: 'Attach nic1 on managementnet',
    caption: 'Adding second network interface nic1 attached to managementnet / managementsubnet-us (10.130.0.0/20).',
    src: '/assets/aistudio/Screenshot_From_2026-11-27_10-42-30_b23e1c5c.png',
  },
  {
    id: 's29',
    index: 29,
    task: 'Task 4',
    timestamp: '10:42:57',
    title: 'Attach nic2 on mynetwork',
    caption: 'Adding third network interface nic2 attached to mynetwork (10.128.0.0/20) on e2-standard-4.',
    src: '/assets/aistudio/Screenshot_From_2026-11-27_10-42-57_d5020f45.png',
  },
  {
    id: 's30',
    index: 30,
    task: 'Task 4',
    timestamp: '10:43:51',
    title: 'vm-appliance Running with 3 NICs',
    caption: 'VM instances view displaying nic0 (172.16.0.3), nic1 (10.130.0.3), and nic2 (10.128.0.3).',
    src: '/assets/aistudio/Screenshot_From_2026-11-27_10-43-51_c780d4b6.png',
  },
  {
    id: 's31',
    index: 31,
    task: 'Task 4',
    timestamp: '10:47:38',
    title: 'Inspect nic0 Details (privatenet)',
    caption: 'Console NIC inspector verifying nic0 IP 172.16.0.3 and external IP 34.71.117.28 on privatesubnet-us.',
    src: '/assets/aistudio/Screenshot_From_2026-11-27_10-47-38_eb406599.png',
  },
  {
    id: 's32',
    index: 32,
    task: 'Task 4',
    timestamp: '10:47:46',
    title: 'Inspect nic2 Details (mynetwork)',
    caption: 'Console NIC inspector verifying nic2 IP 10.128.0.3 and external IP 34.67.232.114 on mynetwork.',
    src: '/assets/aistudio/Screenshot_From_2026-11-27_10-47-46_1879e580.png',
  },
  {
    id: 's33',
    index: 33,
    task: 'Task 4',
    timestamp: '10:48:44',
    title: 'Inspect nic1 Details (managementnet)',
    caption: 'Console NIC inspector verifying nic1 IP 10.130.0.3 and external IP 35.224.170.77 on managementsubnet-us.',
    src: '/assets/aistudio/Screenshot_From_2026-11-27_10-48-44_a518237c.png',
  },
  {
    id: 's34',
    index: 34,
    task: 'Task 4',
    timestamp: '10:48:48',
    title: 'VM Instances Console Overview',
    caption: 'All 5 Compute Engine VMs running prior to SSH inspection on vm-appliance.',
    src: '/assets/aistudio/Screenshot_From_2026-11-27_10-48-48_2499ea80.png',
  },
  {
    id: 's35',
    index: 35,
    task: 'Task 4',
    timestamp: '10:49:32',
    title: 'Linux Interface Inspection (sudo ifconfig)',
    caption: 'Inside vm-appliance: ens4 (172.16.0.3), ens5 (10.130.0.3), and ens6 (10.128.0.3) active.',
    src: '/assets/aistudio/Screenshot_From_2026-11-27_10-49-32_f566e9e4.png',
  },
  {
    id: 's36',
    index: 36,
    task: 'Task 4',
    timestamp: '10:53:36',
    title: 'Ping privatenet & managementnet from vm-appliance',
    caption: '0% packet loss pinging 172.16.0.2, hostname privatenet-us-vm, and 10.130.0.2.',
    src: '/assets/aistudio/Screenshot_From_2026-11-27_10-53-36_7cef3be0.png',
  },
  {
    id: 's37',
    index: 37,
    task: 'Task 4',
    timestamp: '10:54:10',
    title: 'Ping mynet-us-vm (10.128.0.2)',
    caption: '0% packet loss reaching mynet-us-vm via ens6 directly connected to 10.128.0.0/20.',
    src: '/assets/aistudio/Screenshot_From_2026-11-27_10-54-10_a70c80c8.png',
  },
  {
    id: 's38',
    index: 38,
    task: 'Task 4',
    timestamp: '10:54:53',
    title: 'Ping mynet-notus-vm (10.148.0.2) Fails',
    caption: '100% packet loss reaching mynet-notus-vm because 10.148.0.0/20 is routed out the ens4 default gateway.',
    src: '/assets/aistudio/Screenshot_From_2026-11-27_10-54-53_a13da4bd.png',
  },
  {
    id: 's39',
    index: 39,
    task: 'Task 4',
    timestamp: '10:55:10',
    title: 'Verify Kernel Routing Table (ip route)',
    caption: 'ip route confirming default via 172.16.0.1 dev ens4 alongside directly connected subnet routes.',
    src: '/assets/aistudio/Screenshot_From_2026-11-27_10-55-10_c5c72c81.png',
  },
  {
    id: 's40',
    index: 40,
    task: 'Task 4',
    timestamp: '10:55:32',
    title: 'Final Routing Table Verification',
    caption: 'Completed multi-NIC routing inspection inside vm-appliance SSH terminal.',
    src: '/assets/aistudio/Screenshot_From_2026-11-27_10-55-32_4d841693.png',
  },
];
