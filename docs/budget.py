"""Проверка казны за 12 игровых недель. Не модель поведения жителей."""
from fractions import Fraction as F

def run(wage=20, bridge=True, trades=30, loan=0, start=500):
    # Девять частных работников и два общинных. Ремонт в начале первой недели.
    cash = F(start + loan - (120 if bridge else 0))
    tax = F(9 * 20 + 2 * wage, 20)
    # Пять облагаемых участков, два арендованных места. Содержание и дань.
    net = tax + 5*2 + 2*5 - (2*wage + 8 + 6)
    weekly = []
    for week in range(1,13):
        cash += net + (trades if bridge and week >= 3 else 0)
        if week <= 10:
            cash -= F(loan * 11,100)
        weekly.append(cash)
    return net, weekly

if __name__ == '__main__':
    for title, opts in [('Без ремонта',dict(bridge=False)),('Мост',{}),
        ('Мало торговцев',dict(trades=12)),('Высокое жалованье',dict(wage=30)),
        ('Низкое жалованье',dict(wage=15)),('Заём',dict(loan=100))]:
        net, weekly = run(**opts)
        print(title, float(net), float(weekly[2]-weekly[1]),float(min(weekly)),float(weekly[-1]))
    for start in [300,400,500]:
        print(start, start//23, *[float(run(start=start,**options)[1][-1])
            for options in [dict(bridge=False),{},dict(wage=30)]])
