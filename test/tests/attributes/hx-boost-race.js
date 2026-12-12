describe('hx-boost navigation race', function() {

    beforeEach(() => {
        setupTest(this.currentTest)
    })

    afterEach(() => {
        cleanupTest()
    })

    it('a newer boosted click replaces one still in flight, so the last click wins', async function () {
        mockResponse('GET', '/slow', () => new Promise(r => setTimeout(() => r('slow'), 50)))
        mockResponse('GET', '/fast', 'fast')
        let div = createProcessedHTML('<div hx-boost:inherited="target:#nav-out"><a id="s" href="/slow">s</a><a id="f" href="/fast">f</a><div id="nav-out"></div></div>');
        div.querySelector('#s').click()
        await htmx.timeout(5)
        div.querySelector('#f').click()
        await htmx.timeout(100)
        assert.equal(div.querySelector('#nav-out').textContent, 'fast')
    })

    it('a boosted link with its own hx-sync keeps it', async function () {
        mockResponse('GET', '/slow', () => new Promise(r => setTimeout(() => r('slow'), 50)))
        mockResponse('GET', '/fast', 'fast')
        let div = createProcessedHTML('<div hx-boost:inherited="target:#nav-out"><a id="s" href="/slow" hx-sync="this:drop">s</a><a id="f" href="/fast">f</a><div id="nav-out"></div></div>');
        div.querySelector('#s').click()
        await htmx.timeout(5)
        div.querySelector('#f').click()
        await htmx.timeout(100)
        assert.equal(div.querySelector('#nav-out').textContent, 'slow', 'its own queue: not replaced, lands last')
    })
})
