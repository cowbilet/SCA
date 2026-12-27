import { Link, useLocation, useParams } from '@tanstack/react-router'
import { useMemo } from 'react'
import type { ActiveLinkOptions } from '@tanstack/react-router'
import type { Award } from '@/types/awards'
import type { Challenge } from '@/types/challenges'
import { useStudentChallenges } from '@/hooks/useStudentChallenges'

export default function AdvisorStudentNavigation() {
    const { studentId } = useParams({ from: '/$advisor/$studentId' })
    const location = useLocation()
    const { data: studentChallenges } = useStudentChallenges(studentId)

    const currentAward = useMemo(() => {
        const pathParts = location.pathname.split('/')
        if (
            pathParts.length >= 4 &&
            ['bronze', 'silver', 'gold'].includes(pathParts[3])
        ) {
            return pathParts[3] as Award
        }
        return undefined
    }, [location.pathname])

    const isAvailable = (award: Award, challenge?: Challenge) =>
        studentChallenges?.some(
            (row) =>
                row.award === award &&
                (!challenge || row.challenges === challenge),
        ) ?? false

    return (
        <div className="flex flex-col gap-4 w-full p-4 drop-shadow-2xl">
            <div className="flex flex-row gap-2">
                <AwardLink
                    link={{
                        to: '/$advisor/$studentId/$award',
                        params: { award: 'bronze' },
                        activeProps: {
                            className: 'bronze text-white border-0!',
                        },
                    }}
                    name="Bronze"
                    disable={!isAvailable('bronze')}
                />
                <AwardLink
                    link={{
                        to: '/$advisor/$studentId/$award',
                        params: { award: 'silver' },
                        activeProps: {
                            className: 'silver text-white border-0!',
                        },
                    }}
                    name="Silver"
                    disable={!isAvailable('silver')}
                />
                <AwardLink
                    link={{
                        to: '/$advisor/$studentId/$award',
                        params: { award: 'gold' },
                        activeProps: { className: 'gold text-white border-0!' },
                    }}
                    name="Gold"
                    disable={!isAvailable('gold')}
                />
            </div>
            <div className="flex flex-row gap-2">
                <AwardLink
                    link={{
                        to: '/$advisor/$studentId/$award/$challenge',
                        params: {
                            award: currentAward!,
                            challenge: 'relationships',
                        },
                        activeProps: { className: 'relationships' },
                    }}
                    name="Relationships"
                    disable={
                        !currentAward ||
                        !isAvailable(currentAward, 'relationships')
                    }
                />
                <AwardLink
                    link={{
                        to: '/$advisor/$studentId/$award/$challenge',
                        params: {
                            award: currentAward!,
                            challenge: 'challenge',
                        },
                        activeProps: { className: 'challenge' },
                    }}
                    name="Challenge"
                    disable={
                        !currentAward || !isAvailable(currentAward, 'challenge')
                    }
                />
                <AwardLink
                    link={{
                        to: '/$advisor/$studentId/$award/$challenge',
                        params: {
                            award: currentAward!,
                            challenge: 'community',
                        },
                        activeProps: { className: 'community' },
                    }}
                    name="Community"
                    disable={
                        !currentAward || !isAvailable(currentAward, 'community')
                    }
                />
                <AwardLink
                    link={{
                        to: '/$advisor/$studentId/$award/$challenge',
                        params: { award: currentAward!, challenge: 'service' },
                        activeProps: { className: 'service' },
                    }}
                    name="Service"
                    disable={
                        !currentAward || !isAvailable(currentAward, 'service')
                    }
                />
            </div>
        </div>
    )
}
function AwardLink({
    link,
    name,
    disable,
}: {
    link: ActiveLinkOptions
    name: string
    disable: boolean
}) {
    return (
        <Link
            {...link}
            disabled={disable}
            className={`bg-white border-2 border-gray-400 flex justify-center items-center text-black px-4 py-2 rounded-lg ${disable ? 'opacity-50 hover:cursor-not-allowed' : ''}`}
        >
            {name}
        </Link>
    )
}
