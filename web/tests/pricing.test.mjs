import assert from 'node:assert/strict'
import test from 'node:test'
import { period, quote } from '../public/pricing.js'

test('UTC peak windows include starts and exclude ends', () => {
  for (const time of ['01:00:00','03:59:59','06:00:00','09:59:59'])
    assert.equal(period(Date.parse('2027-01-04T'+time+'Z')), 'Peak')
  for (const time of ['00:59:59','04:00:00','05:59:59','10:00:00','23:59:59'])
    assert.equal(period(Date.parse('2027-01-04T'+time+'Z')), 'Off-peak')
})

test('holiday breaks and weekends including make-up Saturdays always get off-peak rates', () => {
  for (const day of ['2026-02-23','2026-10-07','2027-01-01','2027-02-05','2027-02-12',
                     '2027-04-05','2027-05-05','2027-06-09','2027-09-15','2027-10-07',
                     '2027-01-09','2027-01-10','2027-02-20'])
    assert.equal(period(Date.parse(day+'T07:00Z')), 'Off-peak', day)
  assert.equal(period(Date.parse('2027-10-08T07:00Z')), 'Peak')
})

const turn = {model:'deepseek-flash', sentAt:Date.parse('2027-01-04T03:59Z'),
              usage:{input:2e6, cached:1e6, output:1e6}}

test('cache split and model rates follow each send time when recalculating', () => {
  for (const [model,peak] of [['deepseek-flash',1.506],['deepseek-v4-pro',5.324]]) {
    const before = {...turn, model}
    const after = {...before, sentAt:turn.sentAt+60000}
    assert.equal(quote(after).cost,peak/2)
    assert.equal(quote(before).cost,peak)
    assert.deepEqual(quote(after,[1,2,3]),{label:'Fixed rate',cost:6})
  }
})

test('missing information never silently charges uncached or peak rates', () => {
  const noSplit = {...turn,usage:{input:1e6,output:1e6}}
  assert.equal(quote(noSplit).cost,undefined)
  assert.equal(quote(noSplit,[1,1,2]).cost,3)
  assert.equal(quote({...turn,model:'other'}).cost,undefined)
  assert.equal(quote({...turn,sentAt:undefined}).cost,undefined)
  const future = {...turn,sentAt:Date.parse('2028-01-03T01:00Z')}
  assert.deepEqual(quote(future),{label:'Holiday calendar unavailable'})
  assert.equal(quote(future,[0,0,0]).cost,0)
})
