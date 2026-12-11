import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import inlineImageUrl from '@/assets/data-url-sample.png?inline'
import httpImageUrl from '@/assets/data-url-sample.png?no-inline'
import { Button } from '@/components/ui/button'
import { siteName } from '@/lib/catalog'

export const Route = createFileRoute('/data-url')({
  head: () => ({ meta: [{ title: `数据网址（Data URL） · ${siteName}` }] }),
  component: DataUrlPage,
})

const initialText = '你好，Data URL #1'
const codeBlock = 'mt-2 block break-all rounded-md bg-muted px-3 py-2 font-mono text-sm'

function ImageExample({ title, url, started }: { title: string; url: string; started: boolean }) {
  const [status, setStatus] = useState(started ? '正在加载…' : '等待加载')

  return (
    <div className="min-w-0 rounded-xl border p-4">
      <h3 className="font-medium">{title}</h3>
      <div className="mt-3 flex items-center gap-3">
        <div className="grid size-16 shrink-0 place-items-center rounded-lg border bg-muted/40">
          {started && (
            <img
              src={url}
              alt="蓝绿色方块上的白色对勾"
              width={48}
              height={48}
              className="[image-rendering:pixelated]"
              onLoad={() => setStatus('加载成功')}
              onError={() => setStatus('加载失败')}
            />
          )}
        </div>
        <p role="status" className="text-sm text-muted-foreground">{status}</p>
      </div>
      <code className={codeBlock}>{url}</code>
    </div>
  )
}

function DataUrlPage() {
  const [run, setRun] = useState<{ id: number; inlineUrl: string; httpUrl: string }>()
  const [input, setInput] = useState(initialText)
  const [decodedText, setDecodedText] = useState<string>()
  const [textStatus, setTextStatus] = useState<'idle' | 'loading' | 'failed'>('idle')
  const textUrl = `data:text/plain;charset=utf-8,${encodeURIComponent(input)}`

  function loadImages() {
    const id = Date.now()
    const httpUrl = new URL(httpImageUrl, window.location.href)
    httpUrl.searchParams.set('run', String(id))
    // Change the MIME parameter to reload the resource without changing its PNG bytes.
    const inlineUrl = inlineImageUrl.replace(';base64,', `;run=${id};base64,`)
    setRun({ id, inlineUrl, httpUrl: httpUrl.href })
  }

  async function readText() {
    setTextStatus('loading')
    setDecodedText(undefined)

    try {
      const response = await fetch(textUrl)
      if (!response.ok) throw new Error(`无法读取文本（${response.status}）`)
      setDecodedText(await response.text())
      setTextStatus('idle')
    } catch {
      setTextStatus('failed')
    }
  }

  return (
    <>
      <h1 className="text-3xl font-semibold tracking-tight sm:text-5xl">数据网址（Data URL）</h1>
      <p className="mt-4 max-w-2xl leading-7 text-muted-foreground">
        数据网址把内容放进 URL 本身。浏览器读取 <code>data:</code> 字符串就能拿到内容，无需向服务器发出单独的 HTTP 请求。
      </p>

      <section className="mt-8" aria-labelledby="data-url-images">
        <h2 id="data-url-images" className="text-xl font-semibold">同一张 PNG，两种加载方式</h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          左边把 PNG 字节编码为 Base64，右边由当前站点提供同一个 PNG 文件。打开 Chrome 的 Network 面板并清空记录，再点击按钮。
        </p>
        <Button className="mt-3" onClick={loadImages}>加载两张图片</Button>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <ImageExample key={`inline-${run?.id}`} title="内嵌图片（data: URL）" url={run?.inlineUrl ?? inlineImageUrl} started={Boolean(run)} />
          <ImageExample key={`http-${run?.id}`} title="独立图片（HTTP 请求）" url={run?.httpUrl ?? httpImageUrl} started={Boolean(run)} />
        </div>
        <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm leading-6 text-muted-foreground">
          <li>在 <strong>Img</strong> 筛选下查看两条记录。点击各自的 <strong>Headers</strong>，对比 Request URL。HTTP 记录的路径中含有 <code>data-url-sample</code>。</li>
          <li>勾选 <strong>More filters → Hide data URLs</strong>。内嵌图片的记录会隐藏，预览里的图片仍然可见。</li>
          <li>保持页面打开，将网络切换为 <strong>Offline</strong>，再点一次按钮。内嵌图片仍可加载，HTTP 图片会加载失败。每次运行会换一个 <code>run</code> 标记，便于重复观察。完成后恢复在线。</li>
        </ol>
      </section>

      <section className="mt-8" aria-labelledby="data-url-text">
        <h2 id="data-url-text" className="text-xl font-semibold">把文本写进 URL</h2>
        <code className={codeBlock}>{'data:[MIME 类型][;base64],<数据>'}</code>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          第一个逗号分隔类型声明和数据。省略类型时默认为 <code>text/plain;charset=US-ASCII</code>。下方明确使用 UTF-8，通过 <code>encodeURIComponent()</code> 编码文本，观察空格和 <code>#</code> 如何变成 <code>%20</code> 和 <code>%23</code>。
        </p>
        <label htmlFor="data-url-input" className="mt-4 block text-sm font-medium">原始文本</label>
        <textarea
          id="data-url-input"
          rows={2}
          value={input}
          disabled={textStatus === 'loading'}
          onChange={(event) => {
            setInput(event.currentTarget.value)
            setDecodedText(undefined)
            setTextStatus('idle')
          }}
          className="mt-2 w-full rounded-md border bg-background px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-ring"
        />
        <p className="mt-3 text-sm font-medium">生成的 Data URL</p>
        <code className={codeBlock}>{textUrl}</code>
        <Button className="mt-3" variant="outline" onClick={readText} disabled={textStatus === 'loading'}>
          用 fetch() 读取文本
        </Button>
        <p role="status" className="mt-2 min-h-5 whitespace-pre-wrap break-words text-sm">
          {textStatus === 'loading' && '正在读取…'}
          {textStatus === 'failed' && '读取失败。'}
          {decodedText !== undefined && <>读取结果{decodedText ? <code className={codeBlock}>{decodedText}</code> : '为空'}</>}
        </p>
      </section>

      <p className="mt-6 text-sm leading-6 text-muted-foreground">
        内嵌适合少量小资源。Base64 编码会让二进制内容增大约三分之一，内嵌资源会随宿主文件一起下载和缓存。作为文档加载时，<code>data:</code> URL 拥有独立的不透明源。
      </p>
      <p className="mt-2 flex flex-wrap gap-x-4 text-sm underline underline-offset-4">
        <a href="https://developer.mozilla.org/zh-CN/docs/Web/URI/Reference/Schemes/data">MDN Data URL</a>
        <a href="https://developer.chrome.com/docs/devtools/network/reference#hide-data-urls">Chrome Network 参考</a>
      </p>
    </>
  )
}
