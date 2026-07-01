/**
 * Aho-Corasick 多模式字符串匹配
 * ==================================================================
 * 一次线性扫描文本即可找出词库中所有出现的模式词,复杂度约为
 * O(n + m + z)(n=文本长度, m=所有模式总长, z=命中数),
 * 远优于「每个词各扫一遍原文」的朴素做法,适合大词库 + 长文案。
 *
 * 该实现与业务解耦:每个模式词可携带任意泛型 payload(这里用来存
 * 分类信息)。构建一次自动机后可对多段文本反复复用。
 *
 * 说明:
 *  - 采用 Map 存储 goto 边,天然支持中文等多字节 Unicode 字符;
 *  - 使用 BFS 构建 fail 指针(失配回退)与 output 链(后缀命中);
 *  - search() 返回所有命中的 { start, end, pattern, payload }。
 */

/** 单条命中结果 */
export interface ACMatch<P> {
  /** 命中模式词 */
  pattern: string;
  /** 模式词携带的 payload */
  payload: P;
  /** 命中在文本中的起始下标(含) */
  start: number;
  /** 命中在文本中的结束下标(不含),即 start + pattern.length */
  end: number;
}

/** 自动机节点 */
interface ACNode<P> {
  /** 子节点:字符 -> 节点索引 */
  next: Map<string, number>;
  /** 失配指针指向的节点索引 */
  fail: number;
  /**
   * 以该节点为结尾的模式词(可能有多个,如「加v」与「v」同时命中)。
   * 存储 { pattern, payload }。
   */
  outputs: Array<{ pattern: string; payload: P }>;
}

export class AhoCorasick<P = unknown> {
  private nodes: ACNode<P>[] = [];
  private built = false;

  constructor() {
    // 索引 0 恒为根节点
    this.nodes.push(this.createNode());
  }

  private createNode(): ACNode<P> {
    return { next: new Map(), fail: 0, outputs: [] };
  }

  /**
   * 向 Trie 中加入一个模式词。必须在 build() 之前调用。
   * 空字符串会被忽略。
   */
  add(pattern: string, payload: P): void {
    if (this.built) {
      throw new Error('AhoCorasick: 已 build(),不能再新增模式词');
    }
    if (!pattern) return;

    // 使用展开运算符按「码点」切分,正确处理 emoji 等代理对字符
    const chars = Array.from(pattern);
    let cur = 0;
    for (const ch of chars) {
      let nextIdx = this.nodes[cur].next.get(ch);
      if (nextIdx === undefined) {
        nextIdx = this.nodes.length;
        this.nodes.push(this.createNode());
        this.nodes[cur].next.set(ch, nextIdx);
      }
      cur = nextIdx;
    }
    this.nodes[cur].outputs.push({ pattern, payload });
  }

  /**
   * 基于已加入的模式词构建 fail 指针与 output 链。
   * 用 BFS 逐层构建;根的直接子节点 fail 指向根。
   */
  build(): void {
    if (this.built) return;

    const root = this.nodes[0];
    const queue: number[] = [];

    // 第 1 层:直接子节点的 fail 指向根(0)
    for (const childIdx of root.next.values()) {
      this.nodes[childIdx].fail = 0;
      queue.push(childIdx);
    }

    // 逐层 BFS
    while (queue.length > 0) {
      const curIdx = queue.shift()!;
      const cur = this.nodes[curIdx];

      for (const [ch, childIdx] of cur.next) {
        // 沿 fail 链找到能接续字符 ch 的节点,作为 child 的 fail
        let failIdx = cur.fail;
        while (failIdx !== 0 && !this.nodes[failIdx].next.has(ch)) {
          failIdx = this.nodes[failIdx].fail;
        }
        const failNext = this.nodes[failIdx].next.get(ch);
        const child = this.nodes[childIdx];
        child.fail =
          failNext !== undefined && failNext !== childIdx ? failNext : 0;

        // 合并 fail 节点的 outputs(后缀词也算命中,如「加v」内含「v」)
        child.outputs.push(...this.nodes[child.fail].outputs);

        queue.push(childIdx);
      }
    }

    this.built = true;
  }

  /**
   * 在 text 中查找所有命中。若尚未 build() 会自动补一次。
   * @param text 待检测文本
   * @returns 命中列表(按出现顺序,下标基于「码点」而非 UTF-16 单元)
   */
  search(text: string): Array<ACMatch<P>> {
    if (!this.built) this.build();

    const results: Array<ACMatch<P>> = [];
    const chars = Array.from(text); // 按码点切分,下标与 add() 保持一致
    let cur = 0;

    for (let i = 0; i < chars.length; i++) {
      const ch = chars[i];

      // 失配则沿 fail 链回退,直到能接续或回到根
      while (cur !== 0 && !this.nodes[cur].next.has(ch)) {
        cur = this.nodes[cur].fail;
      }
      cur = this.nodes[cur].next.get(ch) ?? 0;

      // 收集当前节点 output 链上的所有命中
      const outputs = this.nodes[cur].outputs;
      if (outputs.length > 0) {
        for (const { pattern, payload } of outputs) {
          const len = Array.from(pattern).length;
          const start = i - len + 1;
          results.push({ pattern, payload, start, end: i + 1 });
        }
      }
    }

    return results;
  }
}
